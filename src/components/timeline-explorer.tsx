"use client";

import Link from "next/link";
import { useTimelineFilters } from "./timeline-filters";
import { useEffect, type CSSProperties } from "react";
import {
  ArrowLeftIcon,
  SearchIcon,
  SparkleIcon,
  TvIcon,
} from "@/components/icons";
import { Poster } from "@/components/poster";
import { TimelineCalendar } from "@/components/timeline-calendar";
import { TimelineSpotlight } from "@/components/timeline-spotlight";
import { StoneIcon } from "@/components/stone-icon";
import { WatchToggle } from "@/components/watch-toggle";
import { useWatch } from "@/components/watch-provider";
import type { PhaseInfo, Title } from "@/data/types";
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

function TitleCard({ item, phase, position }: { position: number; item: Title; phase: PhaseInfo }) {
  const href = getTitleHref(item);
  const series = isSeries(item);
  const itemStones = getStonesForTitle(item.slug);

  return (
    <div
      id={`entry-${item.slug}`}
      tabIndex={-1}
      className="timeline-item"
      data-calendar-year={formatFaYear(item.releaseDate)}
      data-calendar-phase={phase.name}
      data-calendar-title={item.titleFa}
    >
      <span className="timeline-item__node" aria-hidden="true">
        {formatFaNumber(position)}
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
              {series ? "SERIES" : `FILM ${formatFaNumber(position)}`}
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
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id.startsWith("entry-")) document.getElementById(id)?.focus({ preventScroll: true });
  }, []);

  const { ready, isWatched, authenticated, saving } = useWatch();
  const { filteredTitles, hasFilters, resetFilters } = useTimelineFilters();
  const groups = phases.map((phase) => ({
    phase,
    phaseTitles: filteredTitles.filter((item) => item.phase === phase.number),
  })).filter((group) => group.phaseTitles.length);
  const ordered = groups.flatMap(({ phaseTitles }) => phaseTitles);
  const positions = new Map(ordered.map((item, index) => [item.slug, index + 1]));

  const watchedTotal = titles.filter((item) => isWatched(item.slug)).length;
  const watchedPercent = Math.round((watchedTotal / Math.max(1, titles.length)) * 100);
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

          <div className="timeline-overview">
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

          {groups.length === 0 ? (
            <div className="timeline-empty">
              <span className="timeline-empty__icon">
                <SearchIcon aria-hidden="true" />
              </span>
              <h3>اثری پیدا نشد</h3>
              <p>فیلترها را تغییر دهید.</p>
              <button type="button" className="btn btn--ghost" onClick={resetFilters}>
                <SparkleIcon aria-hidden="true" />
                نمایش همه آثار
              </button>
            </div>
          ) : (
            groups.map(({ phase, phaseTitles }) => {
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
                      <TitleCard key={item.slug} item={item} phase={phase} position={positions.get(item.slug)!} />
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
