"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  ArrowLeftIcon,
  FilterIcon,
  SearchIcon,
  SparkleIcon,
  TvIcon,
  XIcon,
} from "@/components/icons";
import { Poster } from "@/components/poster";
import { TimelineCalendar } from "@/components/timeline-calendar";
import { TimelineSpotlight } from "@/components/timeline-spotlight";
import { StoneIcon } from "@/components/stone-icon";
import { WatchToggle } from "@/components/watch-toggle";
import { useWatch } from "@/components/watch-provider";
import type {
  MediaKind,
  PhaseInfo,
  PhaseNumber,
  Title,
  TitleImportance,
  TitleMedium,
  TitleStatus,
} from "@/data/types";
import { movies, seriesTitles, titles } from "@/data/titles";
import { phases } from "@/data/phases";
import { getStonesForTitle } from "@/data/stones";
import {
  formatEpisodes,
  formatFaNumber,
  formatFaYear,
  formatRuntime,
} from "@/lib/format";
import { getTitleHref, importanceLabels, isSeries, mediumLabels } from "@/lib/media";

type PhaseFilter = "all" | PhaseNumber;
type StatusFilter = "all" | TitleStatus;
type KindFilter = "all" | MediaKind;
type WatchFilter = "all" | "watched" | "unwatched";
type ImportanceFilter = "all" | TitleImportance;
type MediumFilter = "all" | TitleMedium;

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchesQuery(item: Title, query: string): boolean {
  if (!query) {
    return true;
  }

  const details = isSeries(item)
    ? [item.creator, item.network, String(item.seasonNumber), "سریال"]
    : [item.director, String(item.number), "فیلم"];

  const haystack = normalize(
    [
      item.title,
      item.titleFa,
      ...details,
      ...item.cast.flatMap((member) => [member.name, member.character]),
    ].join(" "),
  );

  return haystack.includes(query);
}

function TitleCard({ item, phase }: { item: Title; phase: PhaseInfo }) {
  const href = getTitleHref(item);
  const series = isSeries(item);
  const itemStones = getStonesForTitle(item.slug);

  return (
    <div
      className="timeline-item"
      data-calendar-year={formatFaYear(item.releaseDate)}
      data-calendar-phase={phase.name}
      data-calendar-title={item.titleFa}
    >
      <span className="timeline-item__node" aria-hidden="true">
        {series ? (
          <span dir="ltr">S{formatFaNumber(item.seasonNumber)}</span>
        ) : (
          formatFaNumber(item.number)
        )}
      </span>
      <article
        className={`timeline-item__card film-card${series ? " film-card--series" : ""}`}
        style={{ "--accent": phase.accent } as CSSProperties}
      >
        <Link
          className="film-card__poster"
          href={href}
          tabIndex={-1}
          aria-hidden="true"
        >
          <Poster title={item} />
        </Link>

        <div className="film-card__body">
          <div className="film-card__meta">
            <span className="film-card__number">
              {series ? "SERIES" : `FILM ${formatFaNumber(item.number)}`}
            </span>
            <span className="film-card__separator" />
            {series ? (
              <>
                <span className="film-card__season">
                  <TvIcon aria-hidden="true" />
                  فصل {formatFaNumber(item.seasonNumber)}
                </span>
                <span className="film-card__separator" />
                <span>{formatFaYear(item.releaseDate)}</span>
                {item.episodes ? (
                  <>
                    <span className="film-card__separator" />
                    <span>{formatEpisodes(item.episodes)}</span>
                  </>
                ) : null}
              </>
            ) : (
              <>
                <span>{formatFaYear(item.releaseDate)}</span>
                {item.runtime ? (
                  <>
                    <span className="film-card__separator" />
                    <span>{formatRuntime(item.runtime)}</span>
                  </>
                ) : null}
              </>
            )}
            {item.status === "upcoming" ? (
              <>
                <span className="film-card__separator" />
                <span className="film-card__status">به‌زودی</span>
              </>
            ) : null}
            <span className="film-card__tags">
              {item.medium === "animation" ? (
                <span className="film-card__medium">{mediumLabels.animation}</span>
              ) : null}
              <span
                className={`film-card__importance film-card__importance--${item.importance}`}
              >
                {importanceLabels[item.importance]}
              </span>
            </span>
          </div>

          <h4 className="film-card__title">
            <Link href={href}>
              {item.titleFa}
              <span className="film-card__title-en" dir="ltr">
                {item.title}
              </span>
            </Link>
          </h4>

          {itemStones.length > 0 ? (
            <p className="film-card__stones">
              <span className="film-card__stones-label">سنگ‌های بی‌نهایت</span>
              {itemStones.map((stone) => (
                <Link
                  key={stone.id}
                  className="film-card__stone"
                  href={`/codex/${stone.slug}`}
                  title={`${stone.name} — ${stone.form}`}
                  aria-label={`${stone.name} در دانشنامه`}
                >
                  <StoneIcon id={stone.id} size={15} decorative />
                </Link>
              ))}
            </p>
          ) : null}

          <p className="film-card__synopsis">{item.synopsis}</p>

          <p className="film-card__cast">
            با بازی {item.cast.slice(0, 3).map((member) => member.name).join("، ")}
          </p>

          <div className="film-card__actions">
            <Link className="film-card__cta" href={href}>
              {series ? "جزئیات سریال" : "جزئیات فیلم"}
              <ArrowLeftIcon aria-hidden="true" />
            </Link>
            <WatchToggle slug={item.slug} kind={item.kind} size="card" />
          </div>
        </div>
      </article>
    </div>
  );
}

export function TimelineExplorer() {
  const { ready, isWatched, authenticated, saving } = useWatch();
  const [query, setQuery] = useState("");
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [importanceFilter, setImportanceFilter] = useState<ImportanceFilter>("all");
  const [mediumFilter, setMediumFilter] = useState<MediumFilter>("all");
  const [watchFilter, setWatchFilter] = useState<WatchFilter>("all");
  const [collapsed, setCollapsed] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const toolbarRef = useRef<HTMLDivElement>(null);

  // The toolbar sticks under the header on wide screens. Once it is pinned,
  // swap its filter rows for a compact bar and keep the search field in reach.
  useEffect(() => {
    const node = toolbarRef.current;

    if (!node) {
      return;
    }

    let frame = 0;

    const update = () => {
      frame = 0;
      const header = Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--header-h"),
      );
      const pinned = (Number.isFinite(header) ? header : 64) + 32;
      const isPinned = node.getBoundingClientRect().top <= pinned;

      setCollapsed(isPinned);

      if (!isPinned) {
        setFiltersOpen(false);
      }
    };

    const onScroll = () => {
      if (frame) {
        return;
      }

      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
      }

      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const normalizedQuery = normalize(query);

  const filteredTitles = useMemo(
    () =>
      titles.filter((item) => {
        if (phaseFilter !== "all" && item.phase !== phaseFilter) {
          return false;
        }

        if (statusFilter !== "all" && item.status !== statusFilter) {
          return false;
        }

        if (kindFilter !== "all" && item.kind !== kindFilter) {
          return false;
        }

        if (importanceFilter !== "all" && item.importance !== importanceFilter) {
          return false;
        }

        if (mediumFilter !== "all" && item.medium !== mediumFilter) {
          return false;
        }

        if (watchFilter !== "all") {
          const watched = isWatched(item.slug);

          if ((watchFilter === "watched") !== watched) {
            return false;
          }
        }

        return matchesQuery(item, normalizedQuery);
      }),
    [kindFilter, phaseFilter, statusFilter, importanceFilter, mediumFilter, watchFilter, normalizedQuery, isWatched],
  );

  const visiblePhases = phases.filter((phase) => {
    if (phaseFilter !== "all" && phase.number !== phaseFilter) {
      return false;
    }

    return filteredTitles.some((item) => item.phase === phase.number);
  });

  const hasFilters =
    normalizedQuery.length > 0 ||
    phaseFilter !== "all" ||
    statusFilter !== "all" ||
    kindFilter !== "all" ||
    importanceFilter !== "all" ||
    mediumFilter !== "all" ||
    watchFilter !== "all";

  const activeFilterCount = [
    phaseFilter !== "all",
    statusFilter !== "all",
    kindFilter !== "all",
    importanceFilter !== "all",
    mediumFilter !== "all",
    watchFilter !== "all",
  ].filter(Boolean).length;

  const resetFilters = () => {
    setQuery("");
    setPhaseFilter("all");
    setStatusFilter("all");
    setKindFilter("all");
    setImportanceFilter("all");
    setMediumFilter("all");
    setWatchFilter("all");
  };

  const watchedTotal = titles.filter((item) => isWatched(item.slug)).length;
  const watchedPercent = Math.round((watchedTotal / Math.max(1, titles.length)) * 100);
  const importanceCounts = titles.reduce(
    (counts, item) => {
      counts[item.importance] += 1;
      return counts;
    },
    { essential: 0, important: 0, optional: 0 },
  );
  const mediumCounts = titles.reduce(
    (counts, item) => {
      counts[item.medium] += 1;
      return counts;
    },
    { "live-action": 0, animation: 0 },
  );

  return (
    <section className="section" id="timeline" aria-labelledby="timeline-title">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">RELEASE ORDER</span>
          <h2 className="section-title" id="timeline-title">
            تایم‌لاین فیلم‌ها و سریال‌ها به ترتیب انتشار
          </h2>
          <p className="section-lead">
            همه {formatFaNumber(titles.length)} اثر دنیای سینمایی مارول، از {formatFaNumber(movies.length)} فیلم
            سینمایی تا {formatFaNumber(seriesTitles.length)} سریال تلویزیونی. با جست‌وجو یا فیلتر
            فاز، نوع اثر، نوع ساخت، اهمیت و وضعیت انتشار، عنوان مورد نظرتان را سریع‌تر پیدا کنید.
          </p>
        </div>

        <div className="timeline-explorer">
          <TimelineSpotlight />

          <div
            ref={toolbarRef}
            className={`timeline-toolbar${collapsed ? " is-compact" : ""}${filtersOpen ? " is-open" : ""}`}
          >
            <div className="timeline-toolbar__main">
              <label className="timeline-search">
                <SearchIcon aria-hidden="true" />
                <span className="sr-only">جست‌وجوی فیلم یا سریال</span>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="جست‌وجوی فیلم، سریال، بازیگر یا سازنده…"
                  autoComplete="off"
                />
                {query ? (
                  <button
                    type="button"
                    className="timeline-search__clear"
                    onClick={() => setQuery("")}
                    aria-label="پاک‌کردن جست‌وجو"
                  >
                    <XIcon aria-hidden="true" />
                  </button>
                ) : null}
              </label>

              <span className="timeline-toolbar__count" aria-hidden="true">
                {formatFaNumber(filteredTitles.length)} اثر
              </span>

              <button
                type="button"
                className="timeline-filters-toggle"
                onClick={() => setFiltersOpen((open) => !open)}
                aria-expanded={filtersOpen}
                aria-controls="timeline-filters"
              >
                <FilterIcon aria-hidden="true" />
                فیلترها
                {activeFilterCount > 0 ? (
                  <span className="timeline-filters-toggle__count">
                    {formatFaNumber(activeFilterCount)}
                  </span>
                ) : null}
              </button>
            </div>

            <div className="timeline-toolbar__filters" id="timeline-filters">
              <div className="timeline-toolbar__row">
                <div className="filter-group" role="group" aria-label="فیلتر وضعیت انتشار">
                {[
                  { value: "all" as const, label: "همه" },
                  { value: "released" as const, label: "منتشرشده" },
                  { value: "upcoming" as const, label: "آینده" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`filter-chip${statusFilter === option.value ? " is-active" : ""}`}
                    onClick={() => setStatusFilter(option.value)}
                    aria-pressed={statusFilter === option.value}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="timeline-toolbar__row">
              <div className="filter-group" role="group" aria-label="فیلتر نوع اثر">
                {[
                  { value: "all" as const, label: "همه آثار" },
                  { value: "movie" as const, label: "فیلم‌ها" },
                  { value: "series" as const, label: "سریال‌ها" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`filter-chip${kindFilter === option.value ? " is-active" : ""}`}
                    onClick={() => setKindFilter(option.value)}
                    aria-pressed={kindFilter === option.value}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <span className="timeline-status">
                {formatFaNumber(titles.filter((item) => item.status === "released").length)} منتشرشده
                {" · "}
                {formatFaNumber(titles.filter((item) => item.status === "upcoming").length)} آینده
              </span>
            </div>

            <div className="timeline-toolbar__row">
              <div className="filter-group" role="group" aria-label="فیلتر فاز">
                <button
                  type="button"
                  className={`filter-chip${phaseFilter === "all" ? " is-active" : ""}`}
                  onClick={() => setPhaseFilter("all")}
                  aria-pressed={phaseFilter === "all"}
                >
                  همه فازها
                </button>
                {phases.map((phase) => (
                  <button
                    key={phase.number}
                    type="button"
                    className={`filter-chip${phaseFilter === phase.number ? " is-active" : ""}`}
                    onClick={() => setPhaseFilter(phase.number)}
                    aria-pressed={phaseFilter === phase.number}
                    style={{ "--accent": phase.accent } as CSSProperties}
                  >
                    {phase.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="timeline-toolbar__row">
              <div className="filter-group" role="group" aria-label="فیلتر نوع ساخت">
                {[
                  { value: "all" as const, label: "همه" },
                  { value: "live-action" as const, label: mediumLabels["live-action"] },
                  { value: "animation" as const, label: mediumLabels.animation },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`filter-chip${mediumFilter === option.value ? " is-active" : ""}`}
                    onClick={() => setMediumFilter(option.value)}
                    aria-pressed={mediumFilter === option.value}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <span className="timeline-status">
                {formatFaNumber(mediumCounts["live-action"])} لایواکشن ·{" "}
                {formatFaNumber(mediumCounts.animation)} انیمیشن
              </span>
            </div>

            <div className="timeline-toolbar__row">
              <div className="filter-group" role="group" aria-label="فیلتر اهمیت اثر">
                {[
                  { value: "all" as const, label: "همه" },
                  { value: "essential" as const, label: importanceLabels.essential },
                  { value: "important" as const, label: importanceLabels.important },
                  { value: "optional" as const, label: importanceLabels.optional },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`filter-chip${importanceFilter === option.value ? " is-active" : ""}`}
                    onClick={() => setImportanceFilter(option.value)}
                    aria-pressed={importanceFilter === option.value}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <span className="timeline-status">
                {formatFaNumber(importanceCounts.essential)} ضروری ·{" "}
                {formatFaNumber(importanceCounts.important)} مهم ·{" "}
                {formatFaNumber(importanceCounts.optional)} اختیاری
              </span>
            </div>

            {ready && authenticated ? (
              <div className="timeline-toolbar__row">
                <div className="filter-group" role="group" aria-label="فیلتر وضعیت تماشا">
                  {[
                    { value: "all" as const, label: "همه" },
                    { value: "watched" as const, label: "دیده‌شده" },
                    { value: "unwatched" as const, label: "ندیده" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`filter-chip${watchFilter === option.value ? " is-active" : ""}`}
                      onClick={() => setWatchFilter(option.value)}
                      aria-pressed={watchFilter === option.value}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>

                <span className="timeline-status">
                  {formatFaNumber(watchedTotal)} دیده‌شده
                </span>
              </div>
            ) : null}

            <div className="timeline-summary" aria-live="polite">
              <span>
                نمایش <strong>{formatFaNumber(filteredTitles.length)}</strong> اثر
                {hasFilters ? " با فیلترهای فعلی" : " در شش فاز"}
              </span>
              {hasFilters ? (
                <button type="button" className="timeline-reset" onClick={resetFilters}>
                  پاک‌کردن فیلترها
                </button>
              ) : null}
            </div>

            {ready && authenticated ? (
              <div className="watch-progress">
                <div className="watch-progress__head">
                  <span>
                    شما <strong>{formatFaNumber(watchedTotal)}</strong> از{" "}
                    {formatFaNumber(titles.length)} اثر را دیده‌اید
                  </span>
                  <span className="watch-progress__state">
                    {saving ? "در حال ذخیره در حساب پاد…" : "ذخیره‌شده در حساب پاد"}
                  </span>
                </div>
                <div
                  className="watch-progress__bar"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={titles.length}
                  aria-valuenow={watchedTotal}
                  aria-label="پیشرفت تماشا"
                >
                  <span style={{ width: `${watchedPercent}%` }} />
                </div>
              </div>
            ) : null}
            </div>
          </div>

          {visiblePhases.length === 0 ? (
            <div className="timeline-empty">
              <span className="timeline-empty__icon">
                <SearchIcon aria-hidden="true" />
              </span>
              <h3>اثری پیدا نشد</h3>
              <p>عبارت جست‌وجو یا فیلترها را تغییر دهید.</p>
              <button type="button" className="btn btn--ghost" onClick={resetFilters}>
                <SparkleIcon aria-hidden="true" />
                نمایش همه آثار
              </button>
            </div>
          ) : (
            visiblePhases.map((phase) => {
              const phaseTitles = filteredTitles.filter((item) => item.phase === phase.number);
              const phaseMovies = phaseTitles.filter((item) => item.kind === "movie").length;
              const phaseSeries = phaseTitles.length - phaseMovies;

              return (
                <section
                  key={phase.number}
                  className="phase-block"
                  id={`phase-${phase.number}`}
                  aria-labelledby={`phase-${phase.number}-title`}
                  style={
                    {
                      "--accent": phase.accent,
                      "--accent-soft": phase.accentSoft,
                    } as CSSProperties
                  }
                >
                  <div className="phase-banner">
                    <div className="phase-banner__content">
                      <span className="phase-banner__kicker">{phase.nameEn}</span>
                      <h3 className="phase-banner__title" id={`phase-${phase.number}-title`}>
                        {phase.name}
                      </h3>
                      <p className="phase-banner__desc">{phase.description}</p>
                    </div>
                    <span className="phase-banner__count">
                      {formatFaNumber(phaseMovies)} فیلم
                      {phaseSeries > 0 ? ` · ${formatFaNumber(phaseSeries)} سریال` : ""} · {phase.years}
                    </span>
                    <span className="phase-banner__num" aria-hidden="true">
                      {formatFaNumber(phase.number)}
                    </span>
                  </div>

                  <div className="timeline-list">
                    {phaseTitles.map((item) => (
                      <TitleCard key={item.slug} item={item} phase={phase} />
                    ))}
                  </div>
                </section>
              );
            })
          )}
        </div>

        <TimelineCalendar />
      </div>
    </section>
  );
}
