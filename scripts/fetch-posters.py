#!/usr/bin/env python3
"""Download posters for every MCU title from OMDb into a flat folder.

Each file is named after the title slug used by the site, so the folder can be
copied straight into public/posters and scripts/posters.mjs picks it up.

Usage:
    python fetch-posters.py --out "D:\\mcu-posters" --api-key YOUR_API_KEY
    python fetch-posters.py --out "D:\\mcu-posters"            (uses OMDB_API_KEY)
    python fetch-posters.py --out "D:\\mcu-posters" --dry-run
    python fetch-posters.py --out "D:\\mcu-posters" --only iron-man,loki-season-1
    python fetch-posters.py --out "D:\\mcu-posters" --imdb tt0371746:iron-man

Only the Python standard library is needed (Python 3.8+).
"""

import argparse
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

API = "https://www.omdbapi.com/"
UA = "MCU-Timeline-poster-fetch/1.0 (+https://mcu.ctrlspace.ir)"
REPORT_NAME = "_posters-report.json"

# slug, OMDb title, release year, OMDb type
TITLES = [
    ("agatha-all-along", "Agatha All Along", 2024, "series"),
    ("ant-man", "Ant-Man", 2015, "movie"),
    ("ant-man-and-the-wasp", "Ant-Man and the Wasp", 2018, "movie"),
    ("ant-man-and-the-wasp-quantumania", "Ant-Man and the Wasp: Quantumania", 2023, "movie"),
    ("avengers-age-of-ultron", "Avengers: Age of Ultron", 2015, "movie"),
    ("avengers-doomsday", "Avengers: Doomsday", 2026, "movie"),
    ("avengers-endgame", "Avengers: Endgame", 2019, "movie"),
    ("avengers-infinity-war", "Avengers: Infinity War", 2018, "movie"),
    ("avengers-secret-wars", "Avengers: Secret Wars", 2027, "movie"),
    ("black-panther", "Black Panther", 2018, "movie"),
    ("black-panther-wakanda-forever", "Black Panther: Wakanda Forever", 2022, "movie"),
    ("black-widow", "Black Widow", 2021, "movie"),
    ("captain-america-brave-new-world", "Captain America: Brave New World", 2025, "movie"),
    ("captain-america-civil-war", "Captain America: Civil War", 2016, "movie"),
    ("captain-america-the-first-avenger", "Captain America: The First Avenger", 2011, "movie"),
    ("captain-america-the-winter-soldier", "Captain America: The Winter Soldier", 2014, "movie"),
    ("captain-marvel", "Captain Marvel", 2019, "movie"),
    ("daredevil-born-again-season-1", "Daredevil: Born Again", 2025, "series"),
    ("daredevil-born-again-season-2", "Daredevil: Born Again", 2026, "series"),
    ("deadpool-and-wolverine", "Deadpool & Wolverine", 2024, "movie"),
    ("doctor-strange", "Doctor Strange", 2016, "movie"),
    ("doctor-strange-in-the-multiverse-of-madness", "Doctor Strange in the Multiverse of Madness", 2022, "movie"),
    ("echo", "Echo", 2024, "series"),
    ("eternals", "Eternals", 2021, "movie"),
    ("eyes-of-wakanda", "Eyes of Wakanda", 2025, "series"),
    ("guardians-of-the-galaxy", "Guardians of the Galaxy", 2014, "movie"),
    ("guardians-of-the-galaxy-vol-2", "Guardians of the Galaxy Vol. 2", 2017, "movie"),
    ("guardians-of-the-galaxy-vol-3", "Guardians of the Galaxy Vol. 3", 2023, "movie"),
    ("hawkeye", "Hawkeye", 2021, "series"),
    ("iron-man", "Iron Man", 2008, "movie"),
    ("iron-man-2", "Iron Man 2", 2010, "movie"),
    ("iron-man-3", "Iron Man 3", 2013, "movie"),
    ("ironheart", "Ironheart", 2025, "series"),
    ("loki-season-1", "Loki", 2021, "series"),
    ("loki-season-2", "Loki", 2023, "series"),
    ("marvel-zombies", "Marvel Zombies", 2025, "series"),
    ("moon-knight", "Moon Knight", 2022, "series"),
    ("ms-marvel", "Ms. Marvel", 2022, "series"),
    ("secret-invasion", "Secret Invasion", 2023, "series"),
    ("shang-chi-and-the-legend-of-the-ten-rings", "Shang-Chi and the Legend of the Ten Rings", 2021, "movie"),
    ("she-hulk-attorney-at-law", "She-Hulk: Attorney at Law", 2022, "series"),
    ("spider-man-brand-new-day", "Spider-Man: Brand New Day", 2026, "movie"),
    ("spider-man-far-from-home", "Spider-Man: Far From Home", 2019, "movie"),
    ("spider-man-homecoming", "Spider-Man: Homecoming", 2017, "movie"),
    ("spider-man-no-way-home", "Spider-Man: No Way Home", 2021, "movie"),
    ("the-avengers", "The Avengers", 2012, "movie"),
    ("the-falcon-and-the-winter-soldier", "The Falcon and the Winter Soldier", 2021, "series"),
    ("the-fantastic-four-first-steps", "The Fantastic Four: First Steps", 2025, "movie"),
    ("the-incredible-hulk", "The Incredible Hulk", 2008, "movie"),
    ("the-marvels", "The Marvels", 2023, "movie"),
    ("thor", "Thor", 2011, "movie"),
    ("thor-love-and-thunder", "Thor: Love and Thunder", 2022, "movie"),
    ("thor-ragnarok", "Thor: Ragnarok", 2017, "movie"),
    ("thor-the-dark-world", "Thor: The Dark World", 2013, "movie"),
    ("thunderbolts", "Thunderbolts*", 2025, "movie"),
    ("visionquest", "VisionQuest", 2026, "series"),
    ("wandavision", "WandaVision", 2021, "series"),
    ("what-if-season-1", "What If...?", 2021, "series"),
    ("what-if-season-2", "What If...?", 2023, "series"),
    ("what-if-season-3", "What If...?", 2024, "series"),
    ("wonder-man", "Wonder Man", 2026, "series"),
    ("your-friendly-neighborhood-spider-man-season-1", "Your Friendly Neighborhood Spider-Man", 2025, "series"),
    ("your-friendly-neighborhood-spider-man-season-2", "Your Friendly Neighborhood Spider-Man", 2027, "series"),
]

IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


class Fatal(Exception):
    pass


def log(message):
    print(message, flush=True)


def request_json(params, api_key, counter):
    query = urllib.parse.urlencode({"apikey": api_key, **params})
    request = urllib.request.Request(
        f"{API}?{query}",
        headers={"User-Agent": UA, "Accept": "application/json"},
    )
    counter[0] += 1

    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            payload = json.loads(response.read().decode("utf-8", "replace"))
    except urllib.error.HTTPError as error:
        if error.code in (401, 403):
            raise Fatal(f"OMDb rejected the API key (HTTP {error.code})")
        return {"error": f"HTTP {error.code}"}
    except urllib.error.URLError as error:
        raise Fatal(f"network error: {error.reason}")

    if payload.get("Response") != "True":
        message = payload.get("Error", "unknown error")
        if re.search(r"invalid api key|request limit|not authorized", message, re.I):
            raise Fatal(message)
        return {"error": message}

    return payload


def candidates(title, year, kind):
    """Lookup variants, most specific first: exact year+type, then looser ones."""
    simple = re.sub(r"[*:!?.]+$", "", title).strip()
    variants = []

    for value, value_year in ((title, True), (simple, True), (title, False), (simple, False)):
        if not value or value in [entry[0] for entry in variants]:
            continue
        variants.append((value, value_year))

    queries = []

    for value, with_year in variants:
        for media_type in (kind, None):
            params = {"t": value}
            if with_year and year:
                params["y"] = str(year)
            if media_type:
                params["type"] = media_type
            queries.append(params)

    return queries


def find_poster(title, year, kind, api_key, counter):
    last_error = "no result"
    wrong_type = None

    for params in candidates(title, year, kind):
        payload = request_json(params, api_key, counter)

        if "error" in payload:
            last_error = payload["error"]
            continue

        if payload.get("Type") and payload.get("Type") != kind:
            wrong_type = f"{payload.get('Title')} ({payload.get('Year')}, {payload.get('Type')})"
            last_error = f"type mismatch: {wrong_type}"
            continue

        poster = (payload.get("Poster") or "").strip()

        if not poster or poster.upper() == "N/A":
            last_error = f"no poster on OMDb for {payload.get('Title')} ({payload.get('Year')})"
            continue

        return {
            "poster": poster,
            "omdbTitle": payload.get("Title"),
            "omdbYear": payload.get("Year"),
            "imdbId": payload.get("imdbID"),
        }

    return {"error": last_error, "typeMismatch": wrong_type}


def find_by_imdb(imdb_id, api_key, counter):
    payload = request_json({"i": imdb_id}, api_key, counter)

    if "error" in payload:
        return {"error": payload["error"]}

    poster = (payload.get("Poster") or "").strip()

    if not poster or poster.upper() == "N/A":
        return {"error": f"no poster on OMDb for {payload.get('Title')}"}

    return {
        "poster": poster,
        "omdbTitle": payload.get("Title"),
        "omdbYear": payload.get("Year"),
        "imdbId": payload.get("imdbID"),
    }


def enlarge(url, width):
    """Ask Amazon for a bigger rendition; the default OMDb URL is 300px wide."""
    if not re.search(r"\._V1", url):
        return url

    if re.search(r"_SX\d+", url):
        return re.sub(r"_SX\d+", f"_SX{width}", url)

    return url


def read_url(url):
    request = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "image/*"})

    with urllib.request.urlopen(request, timeout=60) as response:
        return response.read()


def looks_like_image(data):
    return (
        data[:3] == b"\xff\xd8\xff"
        or data[:8] == b"\x89PNG\r\n\x1a\n"
        or (data[:4] == b"RIFF" and data[8:12] == b"WEBP")
    )


def extension_for(url, data):
    for extension in IMAGE_EXTENSIONS:
        if url.lower().split("?")[0].endswith(extension):
            return ".jpg" if extension == ".jpeg" else extension

    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return ".png"
    if data[:4] == b"RIFF":
        return ".webp"

    return ".jpg"


def download(poster_url, target, width):
    url = enlarge(poster_url, width)
    data = read_url(url)

    if len(data) < 1024 or not looks_like_image(data):
        raise ValueError(f"response is not an image ({len(data)} bytes)")

    temporary = target.with_suffix(target.suffix + ".part")
    temporary.write_bytes(data)
    os.replace(temporary, target)

    return len(data)


def parse_imdb_overrides(values):
    overrides = {}

    for value in values or []:
        if ":" not in value:
            raise SystemExit(f"--imdb expects IMDB_ID:SLUG, got {value!r}")
        imdb_id, slug = value.split(":", 1)
        overrides[slug.strip()] = imdb_id.strip()

    return overrides


def main():
    parser = argparse.ArgumentParser(description="Download MCU posters from OMDb.")
    parser.add_argument("--out", required=True, help="folder that receives <slug>.jpg files")
    parser.add_argument("--api-key", default=os.environ.get("OMDB_API_KEY"), help="OMDb key (or set OMDB_API_KEY)")
    parser.add_argument("--force", action="store_true", help="re-download files that already exist")
    parser.add_argument("--dry-run", action="store_true", help="list the titles and exit without network calls")
    parser.add_argument("--only", default="", help="comma separated slugs to process")
    parser.add_argument("--width", type=int, default=1000, help="requested image width (default 1000)")
    parser.add_argument("--delay", type=float, default=1.0, help="seconds between titles (default 1.0)")
    parser.add_argument("--imdb", action="append", metavar="ID:SLUG", help="fetch a known IMDb id into a slug")
    args = parser.parse_args()

    out_dir = Path(args.out).expanduser().resolve()
    only = {slug.strip() for slug in args.only.split(",") if slug.strip()}
    overrides = parse_imdb_overrides(args.imdb)
    titles = [entry for entry in TITLES if not only or entry[0] in only]

    unknown = only - {entry[0] for entry in TITLES}
    if unknown:
        raise SystemExit(f"unknown slug(s): {', '.join(sorted(unknown))}")

    if args.dry_run:
        log(f"{len(titles)} title(s) would be requested from OMDb, writing to {out_dir}")
        for slug, title, year, kind in titles:
            log(f"  {slug:<48} {title} ({year}, {kind})")
        return 0

    if not args.api_key:
        raise SystemExit("missing API key: pass --api-key or set OMDB_API_KEY")

    out_dir.mkdir(parents=True, exist_ok=True)

    results = {"ok": [], "skipped": [], "missing": [], "errors": []}
    counter = [0]

    for index, (slug, title, year, kind) in enumerate(titles, start=1):
        prefix = f"[{index}/{len(titles)}] {slug}"
        existing = sorted(
            path for path in out_dir.glob(f"{slug}.*") if path.suffix.lower() in IMAGE_EXTENSIONS
        )

        if existing and not args.force:
            log(f"{prefix}: exists, skipped")
            results["skipped"].append({"slug": slug, "file": existing[0].name})
            continue

        try:
            if slug in overrides:
                info = find_by_imdb(overrides[slug], args.api_key, counter)
            else:
                info = find_poster(title, year, kind, args.api_key, counter)
        except Fatal as fatal:
            log(f"{prefix}: fatal: {fatal}")
            write_report(out_dir, results, counter[0], args, titles)
            return 2

        if "error" in info:
            log(f"{prefix}: {info['error']}")
            results["missing"].append(
                {
                    "slug": slug,
                    "title": title,
                    "year": year,
                    "kind": kind,
                    "reason": info["error"],
                }
            )
            time.sleep(args.delay)
            continue

        try:
            target = out_dir / f"{slug}.jpg"
            size = download(info["poster"], target, args.width)
        except (urllib.error.URLError, OSError, ValueError) as error:
            log(f"{prefix}: download failed: {error}")
            results["errors"].append(
                {"slug": slug, "title": title, "poster": info["poster"], "reason": str(error)}
            )
            time.sleep(args.delay)
            continue

        log(f"{prefix}: saved {size // 1024} KB from {info['omdbTitle']} ({info['omdbYear']})")
        results["ok"].append(
            {
                "slug": slug,
                "file": target.name,
                "bytes": size,
                "omdbTitle": info["omdbTitle"],
                "omdbYear": info["omdbYear"],
                "imdbId": info["imdbId"],
            }
        )
        time.sleep(args.delay)

    write_report(out_dir, results, counter[0], args, titles)

    log("")
    log(
        f"done: {len(results['ok'])} saved, {len(results['skipped'])} skipped, "
        f"{len(results['missing'])} not found, {len(results['errors'])} failed, "
        f"{counter[0]} API request(s)"
    )

    if results["missing"] or results["errors"]:
        log(f"details: {out_dir / REPORT_NAME}")
        log("retry a single title with an IMDb id, for example:")
        log('  --imdb tt0371746:iron-man')

    if counter[0] > 900:
        log("warning: close to the 1000 requests/day limit of a free OMDb key")

    return 0


def write_report(out_dir, results, requests, args, titles):
    report = {
        "generated": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "requests": requests,
        "totalTitles": len(titles),
        "ok": results["ok"],
        "skipped": results["skipped"],
        "missing": results["missing"],
        "errors": results["errors"],
    }
    (out_dir / REPORT_NAME).write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except (AttributeError, ValueError):
        pass

    sys.exit(main())
