"use client";

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import {
  ArrowLeftIcon,
  SearchIcon,
  SparkleIcon,
  XIcon,
} from "@/components/icons";
import { Poster } from "@/components/poster";
import type { Film, PhaseInfo, PhaseNumber, FilmStatus } from "@/data/types";
import { films } from "@/data/films";
import { phases } from "@/data/phases";
import {
  formatFaNumber,
  formatFaYear,
  formatRuntime,
} from "@/lib/format";

type PhaseFilter = "all" | PhaseNumber;
type StatusFilter = "all" | FilmStatus;

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchesQuery(film: Film, query: string): boolean {
  if (!query) {
    return true;
  }

  const haystack = normalize(
    [
      film.title,
      film.titleFa,
      film.director,
      String(film.number),
      ...film.cast.flatMap((member) => [member.name, member.character]),
    ].join(" "),
  );

  return haystack.includes(query);
}

function FilmCard({ film, phase }: { film: Film; phase: PhaseInfo }) {
  const href = `/movies/${film.slug}`;

  return (
    <div className="timeline-item">
      <span className="timeline-item__node" aria-hidden="true">
        {formatFaNumber(film.number)}
      </span>
      <article
        className="film-card"
        style={{ "--accent": phase.accent } as CSSProperties}
      >
        <Link
          className="film-card__poster"
          href={href}
          tabIndex={-1}
          aria-hidden="true"
        >
          <Poster film={film} />
        </Link>

        <div className="film-card__body">
          <div className="film-card__meta">
            <span className="film-card__number">
              FILM {formatFaNumber(film.number)}
            </span>
            <span className="film-card__separator" />
            <span>{formatFaYear(film.releaseDate)}</span>
            {film.runtime ? (
              <>
                <span className="film-card__separator" />
                <span>{formatRuntime(film.runtime)}</span>
              </>
            ) : null}
            {film.status === "upcoming" ? (
              <>
                <span className="film-card__separator" />
                <span className="film-card__status">اکران آینده</span>
              </>
            ) : null}
          </div>

          <h4 className="film-card__title">
            <Link href={href}>
              {film.titleFa}
              <span className="film-card__title-en" dir="ltr">
                {film.title}
              </span>
            </Link>
          </h4>

          <p className="film-card__synopsis">{film.synopsis}</p>

          <p className="film-card__cast">
            با بازی {film.cast.slice(0, 3).map((member) => member.name).join("، ")}
          </p>

          <Link className="film-card__cta" href={href}>
            جزئیات فیلم
            <ArrowLeftIcon aria-hidden="true" />
          </Link>
        </div>
      </article>
    </div>
  );
}

export function TimelineExplorer() {
  const [query, setQuery] = useState("");
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const normalizedQuery = normalize(query);

  const filteredFilms = useMemo(
    () =>
      films.filter((film) => {
        if (phaseFilter !== "all" && film.phase !== phaseFilter) {
          return false;
        }

        if (statusFilter !== "all" && film.status !== statusFilter) {
          return false;
        }

        return matchesQuery(film, normalizedQuery);
      }),
    [phaseFilter, statusFilter, normalizedQuery],
  );

  const visiblePhases = phases.filter((phase) => {
    if (phaseFilter !== "all" && phase.number !== phaseFilter) {
      return false;
    }

    return filteredFilms.some((film) => film.phase === phase.number);
  });

  const hasFilters =
    normalizedQuery.length > 0 || phaseFilter !== "all" || statusFilter !== "all";

  const resetFilters = () => {
    setQuery("");
    setPhaseFilter("all");
    setStatusFilter("all");
  };

  return (
    <section className="section" id="timeline" aria-labelledby="timeline-title">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">RELEASE ORDER</span>
          <h2 className="section-title" id="timeline-title">
            تایم‌لاین فیلم‌ها به ترتیب اکران
          </h2>
          <p className="section-lead">
            همه {formatFaNumber(films.length)} فیلم دنیای سینمایی مارول، از فاز یک تا فاز شش.
            با جست‌وجو یا فیلتر فاز و وضعیت، فیلم مورد نظرتان را سریع‌تر پیدا کنید.
          </p>
        </div>

        <div className="timeline-explorer">
          <div className="timeline-toolbar">
            <div className="timeline-toolbar__row">
              <label className="timeline-search">
                <SearchIcon aria-hidden="true" />
                <span className="sr-only">جست‌وجوی فیلم</span>
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="جست‌وجوی فیلم، بازیگر یا کارگردان…"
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

              <div className="filter-group" role="group" aria-label="فیلتر وضعیت اکران">
                {[
                  { value: "all" as const, label: "همه" },
                  { value: "released" as const, label: "اکران‌شده" },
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

              <span className="timeline-status">
                {formatFaNumber(films.filter((film) => film.status === "released").length)} اکران‌شده
                {" · "}
                {formatFaNumber(films.filter((film) => film.status === "upcoming").length)} آینده
              </span>
            </div>

            <div className="timeline-summary" aria-live="polite">
              <span>
                نمایش <strong>{formatFaNumber(filteredFilms.length)}</strong> فیلم
                {hasFilters ? " با فیلترهای فعلی" : " در شش فاز"}
              </span>
              {hasFilters ? (
                <button type="button" className="timeline-reset" onClick={resetFilters}>
                  پاک‌کردن فیلترها
                </button>
              ) : null}
            </div>
          </div>

          {visiblePhases.length === 0 ? (
            <div className="timeline-empty">
              <span className="timeline-empty__icon">
                <SearchIcon aria-hidden="true" />
              </span>
              <h3>فیلمی پیدا نشد</h3>
              <p>عبارت جست‌وجو یا فیلترها را تغییر دهید.</p>
              <button type="button" className="btn btn--ghost" onClick={resetFilters}>
                <SparkleIcon aria-hidden="true" />
                نمایش همه فیلم‌ها
              </button>
            </div>
          ) : (
            visiblePhases.map((phase) => {
              const phaseFilms = filteredFilms.filter((film) => film.phase === phase.number);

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
                      {formatFaNumber(phaseFilms.length)} فیلم · {phase.years}
                    </span>
                    <span className="phase-banner__num" aria-hidden="true">
                      {formatFaNumber(phase.number)}
                    </span>
                  </div>

                  <div className="timeline-list">
                    {phaseFilms.map((film) => (
                      <FilmCard key={film.slug} film={film} phase={phase} />
                    ))}
                  </div>
                </section>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
