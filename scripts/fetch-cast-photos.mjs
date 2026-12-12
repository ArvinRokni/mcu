// Downloads free-licensed cast photos from Wikimedia Commons for every actor in
// src/data/titles, saves 200px thumbnails in public/cast and writes
// src/data/cast-photos.ts with the attribution data shown in the UI.
//
// Usage: node scripts/fetch-cast-photos.mjs [--limit N] [--force]
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const UA = "MCU-Timeline/1.0 (https://mcu.ctrlspace.ir) cast photo fetch";
const OUT_DIR = "public/cast";
const MANIFEST = "src/data/cast-photos.ts";
const THUMB_WIDTH = "200";
const DELAY_MS = 200;

const args = process.argv.slice(2);
const limitFlag = args.indexOf("--limit");
const limit = limitFlag === -1 ? Infinity : Number(args[limitFlag + 1]);
const force = args.includes("--force");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function api(host, params) {
  const url = new URL(`https://${host}/w/api.php`);
  url.search = new URLSearchParams({ format: "json", ...params }).toString();
  const response = await fetch(url, { headers: { "user-agent": UA } });

  if (!response.ok) {
    throw new Error(`${host} responded ${response.status}`);
  }

  return response.json();
}

const clean = (value) =>
  (value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/gi, " ")
    .trim()
    .toLowerCase();

const slugify = (value) => normalize(value).replace(/\s+/g, "-");

const personPattern = /actor|actress|voice|performer|comedian|filmmaker|model|musician|singer|rapper|presenter|artist/i;

async function pageInfo(title) {
  const data = await api("en.wikipedia.org", {
    action: "query",
    titles: title,
    prop: "pageimages|pageprops|description",
    piprop: "thumbnail|name",
    pithumbsize: THUMB_WIDTH,
    redirects: "1",
  });

  return Object.values(data.query?.pages ?? {})[0] ?? null;
}

async function resolve(name) {
  const attempts = [];
  const direct = await pageInfo(name);

  if (direct) {
    attempts.push(direct);
  }

  if (!direct || direct.missing !== undefined || direct.pageprops?.disambiguation !== undefined) {
    const search = await api("en.wikipedia.org", {
      action: "query",
      list: "search",
      srsearch: `${name} actor`,
      srlimit: "5",
    });

    for (const hit of search.query?.search ?? []) {
      if (!normalize(hit.title).includes(normalize(name))) {
        continue;
      }

      const candidate = await pageInfo(hit.title);

      if (candidate) {
        attempts.push(candidate);
      }
    }
  }

  let reason = "no page";

  for (const page of attempts) {
    if (!page || page.missing !== undefined || page.pageprops?.disambiguation !== undefined) {
      continue;
    }

    const description = clean(page.description);

    if (!normalize(page.title).includes(normalize(name))) {
      reason = `resolved to unrelated page: ${page.title}`;
      continue;
    }

    if (!personPattern.test(description)) {
      reason = `not a person page: ${page.title} (${description || "no description"})`;
      continue;
    }

    if (!page.thumbnail?.source || !page.pageimage) {
      reason = `no image: ${page.title}`;
      continue;
    }

    const commons = await api("commons.wikimedia.org", {
      action: "query",
      titles: `File:${page.pageimage}`,
      prop: "imageinfo",
      iiprop: "extmetadata",
    });
    const filePage = Object.values(commons.query?.pages ?? {})[0];

    if (!filePage || filePage.missing !== undefined) {
      reason = `image is not on Commons (likely non-free): ${page.pageimage}`;
      continue;
    }

    const meta = filePage.imageinfo?.[0]?.extmetadata ?? {};
    const license = clean(meta.LicenseShortName?.value) || "Wikimedia Commons";
    const licenseUrl = meta.LicenseUrl?.value ?? null;

    if (/fair use|non-free/i.test(license)) {
      reason = `non-free license: ${license}`;
      continue;
    }

    return {
      thumbnail: page.thumbnail.source.split("?")[0],
      author: clean(meta.Artist?.value) || "Unknown (Wikimedia Commons)",
      license,
      licenseUrl,
      source: `https://commons.wikimedia.org/wiki/File:${encodeURI(page.pageimage.replace(/ /g, "_"))}`,
    };
  }

  return { error: reason };
}

function castNames() {
  const dir = "src/data/titles";
  const names = new Set();

  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".ts")) continue;

    const text = readFileSync(`${dir}/${file}`, "utf8");

    for (const match of text.matchAll(/\{ name: "([^"]+)", character: "[^"]+" \}/g)) {
      names.add(match[1]);
    }
  }

  return [...names].sort((a, b) => a.localeCompare(b));
}

mkdirSync(OUT_DIR, { recursive: true });

const names = castNames();
const entries = [];
const failures = [];
let done = 0;

for (const name of names) {
  if (done >= limit) break;
  done += 1;

  const slug = slugify(name);
  let photo;

  try {
    photo = await resolve(name);
  } catch (error) {
    failures.push({ name, reason: String(error) });
    await sleep(DELAY_MS);
    continue;
  }

  if (photo.error) {
    failures.push({ name, reason: photo.error });
    await sleep(DELAY_MS);
    continue;
  }

  const extension = photo.thumbnail.toLowerCase().includes(".png") ? "png" : "jpg";
  const file = `${slug}.${extension}`;
  const target = `${OUT_DIR}/${file}`;

  try {
    if (force || !existsSync(target)) {
      const image = await fetch(photo.thumbnail, { headers: { "user-agent": UA } });

      if (!image.ok) {
        throw new Error(`download ${image.status}`);
      }

      const type = image.headers.get("content-type") ?? "";

      if (!type.startsWith("image/")) {
        throw new Error(`unexpected content-type ${type}`);
      }

      writeFileSync(target, Buffer.from(await image.arrayBuffer()));
    }

    entries.push({ name, file, author: photo.author, license: photo.license, licenseUrl: photo.licenseUrl, source: photo.source });
  } catch (error) {
    failures.push({ name, reason: String(error) });
  }

  await sleep(DELAY_MS);
}

entries.sort((a, b) => a.name.localeCompare(b.name));

const lines = entries.map((entry) => {
  const fields = [
    `file: ${JSON.stringify(entry.file)}`,
    `author: ${JSON.stringify(entry.author)}`,
    `license: ${JSON.stringify(entry.license)}`,
    ...(entry.licenseUrl ? [`licenseUrl: ${JSON.stringify(entry.licenseUrl)}`] : []),
    `source: ${JSON.stringify(entry.source)}`,
  ];

  return `  ${JSON.stringify(entry.name)}: { ${fields.join(", ")} },`;
});

writeFileSync(
  MANIFEST,
  [
    "// Generated by scripts/fetch-cast-photos.mjs — free-licensed photos from Wikimedia Commons.",
    "export interface CastPhoto {",
    "  file: string;",
    "  author: string;",
    "  license: string;",
    "  licenseUrl?: string;",
    "  source: string;",
    "}",
    "",
    "export const castPhotos: Record<string, CastPhoto> = {",
    ...lines,
    "};",
    "",
  ].join("\n"),
);

writeFileSync(
  "scripts/cast-photos-report.json",
  `${JSON.stringify({ total: names.length, withPhoto: entries.length, failures }, null, 2)}\n`,
);

console.log(`cast photos: ${entries.length}/${names.length} resolved, ${failures.length} skipped`);
