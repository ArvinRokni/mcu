import Link from "next/link";
import { ArrowLeftIcon, CalendarIcon, FilmIcon, LayersIcon, SparkleIcon } from "@/components/icons";
import { Poster } from "@/components/poster";
import { films, getFilmBySlug, releasedFilms, upcomingFilms } from "@/data/films";
import { phases, sagas } from "@/data/phases";
import { formatFaDate, formatFaNumber, formatFaYear } from "@/lib/format";

export function Hero() {
  const firstFilm = films[0];
  const latestReleased = releasedFilms[releasedFilms.length - 1];
  const centerFilm = getFilmBySlug("the-avengers") ?? latestReleased;
  const closingFilm = getFilmBySlug("avengers-endgame") ?? films[films.length - 1];
  const nextUpcoming = upcomingFilms[0];
  const lastFilm = films[films.length - 1];
  const spanYears =
    firstFilm && lastFilm ? `${formatFaYear(firstFilm.releaseDate)}–${formatFaYear(lastFilm.releaseDate)}` : "";

  const stats = [
    { value: formatFaNumber(films.length), label: "فیلم در تایم‌لاین" },
    { value: formatFaNumber(phases.length), label: "فاز داستانی" },
    { value: formatFaNumber(sagas.length), label: "ساگا" },
    { value: formatFaNumber(Number(lastFilm.releaseDate.slice(0, 4)) - Number(firstFilm.releaseDate.slice(0, 4)) + 1), label: "سال سینما" },
  ];

  const posterCards = [
    { film: firstFilm, className: "hero-stack__card--one" },
    { film: centerFilm, className: "hero-stack__card--two" },
    { film: closingFilm, className: "hero-stack__card--three" },
  ].filter((card): card is { film: NonNullable<typeof card.film>; className: string } => Boolean(card.film));

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__content">
          {nextUpcoming ? (
            <Link className="hero__badge" href={`/movies/${nextUpcoming.slug}`}>
              فیلم بعدی: {nextUpcoming.titleFa} — {formatFaDate(nextUpcoming.releaseDate)}
            </Link>
          ) : (
            <span className="hero__badge">همه فیلم‌ها اکران شده‌اند</span>
          )}

          <h1 className="hero__title" id="hero-title">
            <span>کل دنیای مارول</span>
            <span className="hero__title-accent">در یک گاه‌شمار</span>
          </h1>

          <p className="hero__lead">
            {formatFaNumber(films.length)} فیلم، {formatFaNumber(phases.length)} فاز و دو ساگا؛ از نخستین پرواز
            آیرون‌من تا نبرد نهایی جهان‌های موازی. هر فیلم را انتخاب کنید تا کارگردان، تاریخ
            اکران، خلاصه داستان و بازیگرانش را ببینید.
          </p>

          <div className="hero__actions">
            <Link className="btn btn--primary" href="#timeline">
              کاوش در تایم‌لاین
              <ArrowLeftIcon aria-hidden="true" />
            </Link>
            {latestReleased ? (
              <Link className="btn btn--ghost" href={`/movies/${latestReleased.slug}`}>
                <SparkleIcon aria-hidden="true" />
                آخرین اکران: {latestReleased.titleFa}
              </Link>
            ) : null}
          </div>

          <dl className="hero__stats">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="hero-stat__label">{stat.label}</dt>
                <dd className="hero-stat__value">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <p className="hero__meta">
            <span>
              <FilmIcon aria-hidden="true" />
              {spanYears}
            </span>
            <span>
              <LayersIcon aria-hidden="true" />
              از ساگای بی‌نهایت تا چندجهانی
            </span>
            <span>
              <CalendarIcon aria-hidden="true" />
              {formatFaNumber(releasedFilms.length)} اکران‌شده
            </span>
          </p>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <div className="hero-stack">
            {posterCards.map(({ film, className }) => (
              <div key={film.slug} className={`hero-stack__card ${className}`}>
                <Poster film={film} priority />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
