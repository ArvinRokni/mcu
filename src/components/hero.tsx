import Link from "next/link";
import { ArrowLeftIcon, CalendarIcon, FilmIcon, LayersIcon, SparkleIcon, TvIcon } from "@/components/icons";
import { Poster } from "@/components/poster";
import {
  titles,
  getTitleBySlug,
  movies,
  releasedTitles,
  seriesTitles,
  upcomingTitles,
} from "@/data/titles";
import { phases } from "@/data/phases";
import { formatFaDate, formatFaNumber, formatFaYear } from "@/lib/format";
import { getTitleHref } from "@/lib/media";

export function Hero() {
  const firstTitle = titles[0];
  const latestReleased = releasedTitles[releasedTitles.length - 1];
  const centerTitle = getTitleBySlug("the-avengers") ?? latestReleased;
  const closingTitle = getTitleBySlug("avengers-endgame") ?? titles[titles.length - 1];
  const nextUpcoming = upcomingTitles[0];
  const lastTitle = titles[titles.length - 1];
  const spanYears =
    firstTitle && lastTitle ? `${formatFaYear(firstTitle.releaseDate)}–${formatFaYear(lastTitle.releaseDate)}` : "";

  const stats = [
    { value: formatFaNumber(titles.length), label: "اثر در تایم‌لاین" },
    { value: formatFaNumber(movies.length), label: "فیلم سینمایی" },
    { value: formatFaNumber(seriesTitles.length), label: "سریال تلویزیونی" },
    { value: formatFaNumber(phases.length), label: "فاز داستانی" },
  ];

  const posterCards = [
    { title: firstTitle, className: "hero-stack__card--one" },
    { title: centerTitle, className: "hero-stack__card--two" },
    { title: closingTitle, className: "hero-stack__card--three" },
  ].filter((card): card is { title: NonNullable<typeof card.title>; className: string } => Boolean(card.title));

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__content">
          {nextUpcoming ? (
            <Link className="hero__badge" href={getTitleHref(nextUpcoming)}>
              بعدی: {nextUpcoming.titleFa} — {formatFaDate(nextUpcoming.releaseDate)}
            </Link>
          ) : (
            <span className="hero__badge">همه آثار منتشر شده‌اند</span>
          )}

          <h1 className="hero__title" id="hero-title">
            <span>کل دنیای مارول</span>
            <span className="hero__title-accent">در یک گاه‌شمار</span>
          </h1>

          <p className="hero__lead">
            {formatFaNumber(titles.length)} فیلم و سریال، {formatFaNumber(phases.length)} فاز و دو ساگا؛ از نخستین
            پرواز آیرون‌من تا نبرد نهایی جهان‌های موازی. هر اثر را انتخاب کنید تا سازنده، تاریخ
            انتشار، خلاصه داستان و بازیگرانش را ببینید.
          </p>

          <div className="hero__actions">
            <Link className="btn btn--primary" href="#timeline">
              کاوش در تایم‌لاین
              <ArrowLeftIcon aria-hidden="true" />
            </Link>
            {latestReleased ? (
              <Link className="btn btn--ghost" href={getTitleHref(latestReleased)}>
                <SparkleIcon aria-hidden="true" />
                آخرین انتشار: {latestReleased.titleFa}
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
              {latestReleased && latestReleased.kind === "series" ? (
                <TvIcon aria-hidden="true" />
              ) : (
                <CalendarIcon aria-hidden="true" />
              )}
              {formatFaNumber(releasedTitles.length)} منتشرشده
            </span>
          </p>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <div className="hero-stack">
            {posterCards.map(({ title, className }) => (
              <div key={title.slug} className={`hero-stack__card ${className}`}>
                <Poster title={title} priority />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
