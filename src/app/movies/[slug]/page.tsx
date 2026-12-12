import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CastAvatar } from "@/components/cast-avatar";
import {
  ArrowLeftIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
} from "@/components/icons";
import { Poster } from "@/components/poster";
import {
  films,
  getAdjacentFilms,
  getFilmBySlug,
  getFilmPosition,
} from "@/data/films";
import { getPhaseByNumber, getSagaById } from "@/data/phases";
import {
  formatEnDate,
  formatFaDate,
  formatFaNumber,
  formatFaYear,
  formatRuntime,
} from "@/lib/format";
import { siteUrl } from "@/lib/site";

type MoviePageProps = {
  params: Promise<{ slug: string }>;
};

export const ensureStatic = "navigation";
// Unknown slugs wait for a static result (404), so navigation is not instant for them.
export const instant = false;

export function generateStaticParams() {
  return films.map((film) => ({ slug: film.slug }));
}

export async function generateMetadata({ params }: MoviePageProps): Promise<Metadata> {
  const { slug } = await params;
  const film = getFilmBySlug(slug);

  if (!film) {
    return {
      title: "فیلم پیدا نشد",
    };
  }

  const title = `${film.titleFa} (${film.title})`;

  return {
    title,
    description: film.synopsis,
    alternates: {
      canonical: `/movies/${film.slug}`,
    },
    openGraph: {
      type: "video.movie",
      url: `/movies/${film.slug}`,
      title,
      description: film.synopsis,
      releaseDate: film.releaseDate,
    },
    twitter: {
      card: "summary",
      title,
      description: film.synopsis,
    },
  };
}

export default async function MoviePage({ params }: MoviePageProps) {
  const { slug } = await params;
  const film = getFilmBySlug(slug);

  if (!film) {
    notFound();
  }

  const phase = getPhaseByNumber(film.phase);

  if (!phase) {
    notFound();
  }

  const saga = getSagaById(phase.saga);
  const { previous, next } = getAdjacentFilms(film.slug);
  const position = getFilmPosition(film.slug) + 1;
  const isUpcoming = film.status === "upcoming";

  const infoItems: {
    label: string;
    value: string;
    english?: boolean;
    sub?: string;
  }[] = [
    {
      label: "کارگردان",
      value: film.director,
      english: true,
    },
    {
      label: "تاریخ اکران",
      value: formatFaDate(film.releaseDate),
      sub: formatEnDate(film.releaseDate),
    },
    {
      label: "مدت زمان",
      value: film.runtime ? formatRuntime(film.runtime) : "اعلام نشده",
    },
    {
      label: "فاز",
      value: `${phase.name} — ${phase.nameEn}`,
    },
    {
      label: "جایگاه در تایم‌لاین",
      value: `فیلم ${formatFaNumber(position)} از ${formatFaNumber(films.length)}`,
    },
    {
      label: "ساگا",
      value: saga ? saga.name : "—",
    },
  ];

  const movieJsonLd = {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: film.title,
    alternateName: film.titleFa,
    description: film.synopsis,
    datePublished: film.releaseDate,
    inLanguage: "en",
    url: `${siteUrl}/movies/${film.slug}`,
    director: {
      "@type": "Person",
      name: film.director,
    },
    actor: film.cast.map((member) => ({
      "@type": "Person",
      name: member.name,
    })),
  };

  return (
    <div className="detail-page">
      <div className="container">
        <nav className="breadcrumbs" aria-label="مسیر صفحه">
          <Link href="/">خانه</Link>
          <span aria-hidden="true">/</span>
          <Link href="/#timeline">تایم‌لاین</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{film.titleFa}</span>
        </nav>

        <header
          className="detail-hero"
          style={
            {
              "--accent": phase.accent,
              "--accent-soft": phase.accentSoft,
            } as CSSProperties
          }
        >
          <div className="detail-hero__bg" aria-hidden="true" />

          <div className="detail-hero__grid">
            <div className="detail-hero__poster">
              <Poster film={film} priority />
            </div>

            <div className="detail-hero__content">
              <div className="detail-kicker">
                <span className="detail-pill detail-pill--accent">
                  {phase.name} · {phase.nameEn}
                </span>
                <span className="detail-pill">{formatFaYear(film.releaseDate)}</span>
                {film.runtime ? (
                  <span className="detail-pill">
                    <ClockIcon aria-hidden="true" />
                    {formatRuntime(film.runtime)}
                  </span>
                ) : null}
                {isUpcoming ? (
                  <span className="detail-pill detail-pill--upcoming">اکران آینده</span>
                ) : (
                  <span className="detail-pill">اکران‌شده</span>
                )}
              </div>

              <h1 className="detail-title-en" dir="ltr">
                {film.title}
              </h1>
              <p className="detail-title-fa">{film.titleFa}</p>
              <p className="detail-lead">{film.synopsis}</p>

              <div className="detail-actions">
                <Link className="btn btn--primary" href="/#timeline">
                  بازگشت به تایم‌لاین
                  <ArrowLeftIcon aria-hidden="true" />
                </Link>
                {previous ? (
                  <Link className="btn btn--ghost" href={`/movies/${previous.slug}`}>
                    <ChevronRightIcon aria-hidden="true" />
                    فیلم قبلی
                  </Link>
                ) : null}
                {next ? (
                  <Link className="btn btn--ghost" href={`/movies/${next.slug}`}>
                    فیلم بعدی
                    <ChevronLeftIcon aria-hidden="true" />
                  </Link>
                ) : null}
              </div>

              <dl className="detail-info">
                {infoItems.map((item) => (
                  <div className="detail-info__item" key={item.label}>
                    <dt className="detail-info__label">{item.label}</dt>
                    <dd
                      className={`detail-info__value${item.english ? " detail-info__value--en" : ""}`}
                    >
                      {item.value}
                      {item.sub ? (
                        <span className="detail-info__sub" dir="ltr">
                          {item.sub}
                        </span>
                      ) : null}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </header>

        <section className="detail-section" aria-labelledby="cast-title">
          <div className="detail-section__head">
            <div>
              <span className="eyebrow">CAST</span>
              <h2 className="detail-section__title" id="cast-title">
                بازیگران اصلی
              </h2>
            </div>
            <span className="detail-section__count">
              {formatFaNumber(film.cast.length)} نفر
            </span>
          </div>

          <div className="cast-grid">
            {film.cast.map((member) => (
              <article className="cast-card" key={`${member.name}-${member.character}`}>
                <CastAvatar member={member} />
                <div className="cast-card__body">
                  <p className="cast-card__name">{member.name}</p>
                  <p className="cast-card__character">{member.character}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="detail-section" aria-labelledby="film-nav-title">
          <div className="detail-section__head">
            <div>
              <span className="eyebrow">KEEP WATCHING</span>
              <h2 className="detail-section__title" id="film-nav-title">
                فیلم قبلی و بعدی در تایم‌لاین
              </h2>
            </div>
          </div>

          <div className="film-nav">
            {previous ? (
              <Link className="film-nav__card" href={`/movies/${previous.slug}`}>
                <div className="film-nav__poster">
                  <Poster film={previous} />
                </div>
                <span className="film-nav__body">
                  <span className="film-nav__label">
                    <ChevronRightIcon aria-hidden="true" />
                    فیلم قبلی
                  </span>
                  <span className="film-nav__title" dir="ltr">
                    {previous.title}
                  </span>
                  <span className="film-nav__title-fa">{previous.titleFa}</span>
                </span>
              </Link>
            ) : (
              <div className="film-nav__card film-nav__placeholder">
                <span className="film-nav__body">
                  <span className="film-nav__label">شروع تایم‌لاین</span>
                  <span className="film-nav__title-fa">فیلم قبلی وجود ندارد</span>
                </span>
              </div>
            )}

            {next ? (
              <Link className="film-nav__card" href={`/movies/${next.slug}`}>
                <div className="film-nav__poster">
                  <Poster film={next} />
                </div>
                <span className="film-nav__body">
                  <span className="film-nav__label">
                    فیلم بعدی
                    <ChevronLeftIcon aria-hidden="true" />
                  </span>
                  <span className="film-nav__title" dir="ltr">
                    {next.title}
                  </span>
                  <span className="film-nav__title-fa">{next.titleFa}</span>
                </span>
              </Link>
            ) : (
              <div className="film-nav__card film-nav__placeholder">
                <span className="film-nav__body">
                  <span className="film-nav__label">پایان تایم‌لاین</span>
                  <span className="film-nav__title-fa">فیلم بعدی وجود ندارد</span>
                </span>
              </div>
            )}
          </div>
        </section>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(movieJsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
