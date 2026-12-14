// Builds src/data/filmography.json from the filmography tables of English
// Wikipedia. Wikidata's query service is blocked from some networks, so the
// tables are the source: for every actor of the site we open their article
// (or the dedicated "List of ... performances" article it points to), parse the
// Film and Television tables and store title + year + kind.
//
// Usage: node scripts/fetch-filmography.mjs [--limit N] [--only "Name,Other"] [--force]

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const UA = "MCU-Timeline/1.0 (https://mcu.ctrlspace.ir) filmography fetch";
const TARGET = "src/data/filmography.json";
const REPORT = "scripts/filmography-report.json";
const DELAY_MS = 250;
const MIN_YEAR = 1920;
const MAX_YEAR = new Date().getUTCFullYear() + 3;

const args = process.argv.slice(2);
const limitFlag = args.indexOf("--limit");
const limit = limitFlag === -1 ? Infinity : Number(args[limitFlag + 1]);
const onlyFlag = args.indexOf("--only");
const only = onlyFlag === -1
  ? null
  : new Set(String(args[onlyFlag + 1] ?? "").split(",").map((name) => name.trim()).filter(Boolean));
const force = args.includes("--force");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const SKIP_SECTION =
  /video game|music video|discograph|theatre|stage|award|accolade|bibliograph|podcast|audio|advert|commercial/i;
const FILM_SECTION = /film|movie|screen|cinema|credits?\b/i;
const SERIES_SECTION = /televis|series|web/i;
const CREDITS_SECTION = /^(acting )?credits$|^filmography$/i;
const FILMOGRAPHY_PAGE =
  /filmograph|performance|on screen|stage and screen|on stage|credits?\b|roles?\b|film and televis/i;
// "List of awards and nominations received by X" carries no credits, but
// "X filmography and discography" and "List of roles and awards of X" do, so
// only pages whose whole subject is awards are skipped here.
const AWARD_ONLY = /^(list of )?(awards|accolades)|^list of awards and nominations/i;
const MAIN_TEMPLATE = /\{\{\s*(?:main article|mainarticle|main list|main|further|see also|see)\s*\|([^}]+)\}\}/gi;

// Cast names whose English Wikipedia article is filed under another title. They
// are listed by hand instead of trusting redirects, because a redirect can land
// on a different person: "Chris Evans" goes to the businessman Christopher Evans.
const ALIASES = {
  "Don Lee": "Ma Dong-seok",
  "Tony Leung": "Tony Leung Chiu-wai",
};

async function wikitext(title) {
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    redirects: "1",
    titles: title,
    prop: "revisions|pageprops|description",
    rvprop: "content",
    rvslots: "main",
  }).toString();
  const response = await fetch(url, { headers: { "user-agent": UA } });

  if (!response.ok) {
    throw new Error(`wikipedia ${response.status}`);
  }

  const data = await response.json();
  const page = data.query?.pages?.[0];

  if (!page || page.missing !== undefined) {
    return null;
  }

  const text = page.revisions?.[0]?.slots?.main?.content;

  if (typeof text !== "string") {
    return null;
  }

  return {
    title: page.title,
    text,
    // "Topics referred to by the same term" is the description Wikipedia gives
    // disambiguation pages, which carry no credits of their own.
    disambiguation:
      page.pageprops?.disambiguation !== undefined ||
      /disambiguation|topics referred to by the same term/i.test(page.description ?? ""),
    description: page.description ?? "",
  };
}

function normalizeName(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/gi, " ")
    .toLowerCase()
    .trim();
}

const PERSON_HINT = /actor|actress|filmmaker|comedian|performer|voice|singer|rapper|model/i;

function stripMarkup(value) {
  return value
    .replace(/<ref[^>]*\/>/gi, "")
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\{\{dts\|(\d{4})[^}]*\}\}/gi, "$1")
    .replace(/\{\{start date\|(\d{4})[^}]*\}\}/gi, "$1")
    .replace(/\{\{[^{}]*\}\}/g, " ")
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/''+/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function sections(text) {
  const result = [];
  const headingPattern = /^(={2,4}) *([^=\n]+?) *\1 *$/gm;
  const matches = [...text.matchAll(headingPattern)];

  for (let index = 0; index < matches.length; index += 1) {
    const start = matches[index].index + matches[index][0].length;
    const end = index + 1 < matches.length ? matches[index + 1].index : text.length;
    result.push({ heading: matches[index][2].trim(), body: text.slice(start, end) });
  }

  return result;
}

function tablesOf(body) {
  const tables = [];
  let depth = 0;
  let start = -1;

  for (const match of body.matchAll(/^\{\||^\|\}/gm)) {
    if (match[0] === "{|") {
      if (depth === 0) start = match.index;
      depth += 1;
    } else if (depth > 0) {
      depth -= 1;

      if (depth === 0 && start !== -1) {
        tables.push(body.slice(start, match.index + 2));
        start = -1;
      }
    }
  }

  return tables;
}

function dropAttributes(piece) {
  return piece.replace(/^[^|]*\|(?!\|)/, (match) =>
    /style=|class=|rowspan=|colspan=|scope=|align=|width=|data-sort-value=/.test(match) ? "" : match,
  );
}

// "||" and "!!" separate cells, but they also appear inside templates such as
// {{sortname||Eternals|dab=film}}, so the split must ignore nested braces.
function splitCells(line) {
  const pieces = [];
  let current = "";
  let braces = 0;
  let brackets = 0;

  for (let index = 0; index < line.length; index += 1) {
    const pair = line.slice(index, index + 2);

    if (pair === "{{") {
      braces += 1;
      current += pair;
      index += 1;
      continue;
    }

    if (pair === "}}") {
      braces = Math.max(braces - 1, 0);
      current += pair;
      index += 1;
      continue;
    }

    if (pair === "[[") {
      brackets += 1;
      current += pair;
      index += 1;
      continue;
    }

    if (pair === "]]") {
      brackets = Math.max(brackets - 1, 0);
      current += pair;
      index += 1;
      continue;
    }

    if ((pair === "||" || pair === "!!") && braces === 0 && brackets === 0) {
      pieces.push(current);
      current = "";
      index += 1;
      continue;
    }

    current += line[index];
  }

  pieces.push(current);

  return pieces;
}

function cellsOf(table) {
  const rows = [];
  let current = null;

  for (const rawLine of table.split("\n")) {
    const line = rawLine.trim();

    if (line.startsWith("|-")) {
      current = [];
      rows.push(current);
      continue;
    }

    if (!current || !(line.startsWith("|") || line.startsWith("!")) || line.startsWith("|}")) {
      continue;
    }

    for (const piece of splitCells(line.slice(1))) {
      current.push(dropAttributes(piece));
    }
  }

  return rows;
}

function headerCellsOf(table) {
  const headers = [];

  for (const rawLine of table.split("\n")) {
    const line = rawLine.trim();

    if (line.startsWith("{|") || line.startsWith("|-") || line.startsWith("|+")) {
      continue;
    }

    if (!line.startsWith("!")) {
      // The first real data row ends the header, which may sit below a "|-"
      // separator (a caption row) rather than at the top of the table.
      break;
    }

    // Headers are written either one per line ("! Year") or as one line with
    // "!!" separators ("! Year !! Title !! Role"); both forms are common.
    for (const piece of splitCells(line.slice(1))) {
      headers.push(stripMarkup(dropAttributes(piece)).toLowerCase());
    }
  }

  return headers;
}

const YEAR_CELL = /^(1[89]\d{2}|20\d{2})(\s*[–-]\s*((1[89]\d{2}|20\d{2})|present))?$/i;

function readLink(cell) {
  const match = cell.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);

  if (!match) {
    return null;
  }

  const target = match[1].trim();
  const label = (match[2] ?? match[1]).trim();
  const plain = stripMarkup(label)
    .replace(/\s*\([^)]*\)\s*$/, "")
    .replace(/''/g, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!plain || /^list of/i.test(target) || /award|academy|golden globe|bafta/i.test(target)) {
    return null;
  }

  return plain;
}

const GENERIC_TITLE =
  /^(short film|short|film|films|television|television film|television series|series|miniseries|documentary|docu(mentary)? series|web series|music video|video game|filmography|tba|tbd|n\/a|himself|herself|themselves|presenter|various|archive footage|—|-)$/i;

const YEAR_HEADER = /^(year|release|date|aired)/i;
const MEDIUM_HEADER = /^(medium|format|type|platform)/i;
// A "Medium" column tells the difference between screen work and stage, games
// or audio, which never belong in a filmography of films and series.
const SCREEN_MEDIUM = /film|movie|short|feature|documentar|television|series|web|streaming|tv\b/i;

// A title written as {{sortname|The|Walking Dead|dab=TV series}} carries its name
// in the template parameters; the link is elsewhere, so rebuild it from there.
function sortNameTitle(cell) {
  const match = cell.match(/\{\{\s*sortname\s*\|([^}]+)\}\}/i);

  if (!match) {
    return null;
  }

  // {{sortname|The|Walking Dead|dab=TV series}} and {{sortname||Eternals|dab=film}}
  // both carry the display name in the first two plain parameters.
  const parts = match[1]
    .split("|")
    .map((part) => part.trim())
    .filter((part) => part && !/^(dab|nolink|link)\s*=/i.test(part));

  const name = parts.slice(0, 2).join(" ").trim();

  return name.length > 1 ? name : null;
}

// Reads the row's Medium column, shifted the same way as the title column when
// the year cell above it carries a rowspan.
function mediumOf(cells, headers, yearIndex) {
  const mediumIndex = headers.findIndex((header) => MEDIUM_HEADER.test(header));

  if (mediumIndex === -1) {
    return "";
  }

  const yearHeader = headers.findIndex((header) => YEAR_HEADER.test(header));
  const index =
    yearIndex === -1 && yearHeader !== -1
      ? mediumIndex - 1
      : yearIndex + mediumIndex - Math.max(yearHeader, 0);

  return stripMarkup(cells[Math.max(index, 0)] ?? "");
}
const TITLE_HEADER = /^(title|film|films|series|show|programme|program|production|work|television series|television film)/i;
const ROLE_HEADER = /^(role|character|notes?|ref|reference|as )/i;

// Tables usually read Year / Title / Role / Notes, but a rowspan on the year
// leaves the trailing rows without that cell, so the title column is located
// by its header and shifted by the one column such a row is missing.
function titleCellOf(cells, headers, yearIndex) {
  const titleIndex = headers.findIndex((header) => TITLE_HEADER.test(header));

  if (titleIndex === -1) {
    const index = cells.findIndex(
      (cell, position) =>
        !ROLE_HEADER.test(headers[position] ?? "") &&
        !YEAR_CELL.test(stripMarkup(cell)) &&
        readLink(cell),
    );

    return index === -1 ? null : cells[index];
  }

  const yearHeader = headers.findIndex((header) => YEAR_HEADER.test(header));
  const index =
    yearIndex === -1 && yearHeader !== -1
      ? titleIndex - 1
      : yearIndex + titleIndex - Math.max(yearHeader, 0);

  return cells[Math.max(index, 0)] ?? null;
}

function creditsFromTable(table, kind, personName) {
  const credits = [];
  const headers = headerCellsOf(table);
  let lastYear = null;

  for (const cells of cellsOf(table)) {
    const plain = cells.map(stripMarkup);
    const yearIndex = plain.findIndex((cell) => YEAR_CELL.test(cell));
    let year = yearIndex === -1 ? null : Number(plain[yearIndex].match(/\d{4}/)[0]);

    if (year === null) {
      year = lastYear;
    } else {
      lastYear = year;
    }

    if (!year || year < MIN_YEAR || year > MAX_YEAR) {
      continue;
    }

    const medium = mediumOf(cells, headers, yearIndex);

    if (medium && !SCREEN_MEDIUM.test(medium)) {
      continue;
    }

    const titleCell = titleCellOf(cells, headers, yearIndex);
    const title = titleCell ? readLink(titleCell) ?? sortNameTitle(titleCell) : null;

    if (
      !title ||
      title.length < 2 ||
      GENERIC_TITLE.test(title) ||
      title.toLowerCase() === personName.toLowerCase()
    ) {
      continue;
    }

    // A "television film" is broadcast on TV but is still a film. It shows up
    // either in a Medium column or only in the Notes column of a Television
    // table, so both are checked before the section decides the kind.
    const rowText = plain.join(" ");
    const televisionFilm = /television film|tv film|television special|tv special|television movie/i.test(
      `${medium} ${rowText}`,
    );
    const rowKind = televisionFilm
      ? "movie"
      : medium && /television|series|web|streaming|tv/i.test(medium)
        ? "series"
        : kind;
    credits.push({ title, year, kind: rowKind });
  }

  return credits;
}

function collectFromPage(page, personName) {
  const credits = [];
  let kind = "movie";

  for (const { heading, body } of sections(page.text)) {
    if (SKIP_SECTION.test(heading)) {
      continue;
    }

    if (SERIES_SECTION.test(heading)) {
      kind = "series";
    } else if (FILM_SECTION.test(heading)) {
      kind = "movie";
    }

    if (!FILM_SECTION.test(heading) && !SERIES_SECTION.test(heading)) {
      continue;
    }

    for (const table of tablesOf(body)) {
      // A plain "Credits" section mixes films and series in one list, so the
      // header of each table decides which one it is.
      const tableKind =
        CREDITS_SECTION.test(heading) && headerCellsOf(table).some((h) => /^(series|show|programme)/.test(h))
          ? "series"
          : kind;
      credits.push(...creditsFromTable(table, tableKind, personName));
    }
  }

  return credits;
}

function filmographyPages(text) {
  const pages = [];

  for (const template of text.matchAll(MAIN_TEMPLATE)) {
    for (const target of template[1].split("|")) {
      const title = target
        .replace(/\[\[|\]\]/g, "")
        .replace(/\{\{.*\}\}/g, "")
        .replace(/^\s*\d+=/, "")
        .trim();

      if (!title || !FILMOGRAPHY_PAGE.test(title) || AWARD_ONLY.test(title)) {
        continue;
      }

      if (!pages.includes(title)) {
        pages.push(title);
      }
    }
  }

  return pages;
}

function dedupe(credits) {
  const seen = new Set();
  const result = [];

  for (const credit of [...credits].sort((a, b) => a.year - b.year || a.title.localeCompare(b.title))) {
    const key = `${credit.title.toLowerCase()}|${credit.year}`;

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    result.push(credit);
  }

  return result;
}

async function searchPerson(name) {
  const url = new URL("https://en.wikipedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    list: "search",
    srsearch: `${name} actor`,
    srlimit: "5",
  }).toString();
  const response = await fetch(url, { headers: { "user-agent": UA } });

  if (!response.ok) {
    throw new Error(`wikipedia search ${response.status}`);
  }

  const data = await response.json();
  const wanted = normalizeName(name);

  for (const hit of data.query?.search ?? []) {
    const title = hit.title;

    if (!normalizeName(title).includes(wanted)) {
      continue;
    }

    const page = await wikitext(title);

    if (!page || page.disambiguation) {
      continue;
    }

    // A same-looking title that is not a performer is the wrong person, for
    // example "Chris Evans" redirecting to the businessman "Christopher Evans".
    if (page.description && !PERSON_HINT.test(page.description)) {
      continue;
    }

    return page;
  }

  return null;
}

async function resolve(name) {
  const subject = ALIASES[name] ?? name;
  let page = await wikitext(subject);

  if (page && (page.disambiguation || normalizeName(page.title) !== normalizeName(subject))) {
    // Redirects can land on a different person or on a disambiguation page.
    page = null;
  }

  if (!page) {
    await sleep(DELAY_MS);
    page = await searchPerson(name);
  }

  if (!page) {
    return { error: "no wikipedia page" };
  }

  const credits = collectFromPage(page, name);
  let source = page.title;

  for (const candidate of filmographyPages(page.text)) {
    await sleep(DELAY_MS);
    const target = await wikitext(candidate);

    if (!target || target.disambiguation) {
      continue;
    }

    const found = collectFromPage(target, name);

    // Dedicated list pages are usually the fullest source, so their rows are
    // merged in; dedupe() drops whatever the person's own article repeats.
    if (found.length > 0) {
      credits.push(...found);
      source = target.title;
    }
  }

  if (credits.length === 0) {
    return { error: `no filmography table on ${page.title}` };
  }

  return {
    page: `https://en.wikipedia.org/wiki/${encodeURI(page.title.replace(/ /g, "_"))}`,
    source,
    credits: dedupe(credits),
  };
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

  return [...names].sort((a, b) => a.localeCompare(b, "en"));
}

function readExisting() {
  if (!existsSync(TARGET)) {
    return { people: {} };
  }

  try {
    return JSON.parse(readFileSync(TARGET, "utf8"));
  } catch {
    return { people: {} };
  }
}

const names = castNames().filter((name) => (only ? only.has(name) : true)).slice(0, limit);
const people = { ...readExisting().people };
const failures = [];
let done = 0;

for (const name of names) {
  let result;

  try {
    result = await resolve(name);
  } catch (error) {
    failures.push({ name, reason: String(error) });
    await sleep(DELAY_MS);
    continue;
  }

  if (result.error) {
    failures.push({ name, reason: result.error });
    await sleep(DELAY_MS);
    continue;
  }

  people[name] = { page: result.page, source: result.source, works: result.credits };
  done += 1;
  process.stdout.write(`\r${done}/${names.length} ${name}`.padEnd(60));
  await sleep(DELAY_MS);
}

const sorted = Object.fromEntries(
  Object.entries(people)
    .filter(([name]) => castNames().includes(name))
    .sort(([a], [b]) => a.localeCompare(b, "en")),
);

writeFileSync(
  TARGET,
  `${JSON.stringify(
    {
      generated: new Date().toISOString(),
      source: "English Wikipedia filmography tables",
      people: sorted,
    },
    null,
    1,
  )}\n`,
);

writeFileSync(
  REPORT,
  `${JSON.stringify(
    {
      total: castNames().length,
      withCredits: Object.keys(sorted).length,
      processed: names.length,
      failures,
    },
    null,
    2,
  )}\n`,
);

const credits = Object.values(sorted).reduce((sum, person) => sum + person.works.length, 0);
console.log(
  `\nfilmography: ${Object.keys(sorted).length}/${castNames().length} people, ${credits} credits, ${failures.length} skipped in this run`,
);

if (!force) {
  console.log("existing entries for names this run did not touch were kept");
}

