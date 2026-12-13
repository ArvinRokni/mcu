import Link from "next/link";
import type { CSSProperties } from "react";
import { CastAvatar } from "@/components/cast-avatar";
import { castPhotos } from "@/data/cast-photos";
import { getEntitiesForTitle, kindLabels } from "@/data/codex";
import {
  ArrowLeftIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  TvIcon,
} from "@/components/icons";
import { Poster } from "@/components/poster";
import { SeriesWatch } from "@/components/series-watch";
import { StoneIcon } from "@/components/stone-icon";
import { WatchToggle } from "@/components/watch-toggle";
import type { Title } from "@/data/types";
import { getStonesForTitle } from "@/data/stones";
import { getTitlePosition, titles, getAdjacentTitles } from "@/data/titles";
import { getPhaseByNumber, getSagaById } from "@/data/phases";
import {
  formatEnDate,
  formatEpisodes,
  formatFaDate,
  formatFaNumber,
  formatFaYear,
  formatRuntime,
} from "@/lib/format";
import {
  getImportanceLabel,
  getMediumLabel,
  getTitleHref,
  importanceNotes,
  isSeries,
} from "@/lib/media";
import { getPersonHref } from "@/lib/people";
import { getTitleJsonLd } from "@/lib/seo";

type InfoItem = {
  label: string;
  value: string;
  english?: boolean;
  sub?: string;
};

export function TitleDetail({ item }: { item: Title }) {
  const phase = getPhaseByNumber(item.phase);

  if (!phase) {
    throw new Error(`Phase ${item.phase} is not configured`);
  }

  const saga = getSagaById(phase.saga);
  const { previous, next } = getAdjacentTitles(item.slug);
  const position = getTitlePosition(item.slug) + 1;
  const isUpcoming = item.status === "upcoming";
  const series = isSeries(item);
  const creditedPhotos = item.cast.flatMap((member) => {
    const photo = castPhotos[member.name];
    return photo ? [{ member, photo }] : [];
  });
  const kindLabel = series ? "سریال" : "فیلم";
  const codexEntities = getEntitiesForTitle(item.slug);
  const itemStones = getStonesForTitle(item.slug);
  const jsonLd = getTitleJsonLd(item);

  const infoItems: InfoItem[] = series
    ? [
        {
          label: "سازنده",
          value: item.creator,
          english: true,
        },
        {
          label: "تاریخ انتشار",
          value: formatFaDate(item.releaseDate),
          sub: formatEnDate(item.releaseDate),
        },
        ...(item.endDate && item.endDate !== item.releaseDate
          ? [
              {
                label: "پایان پخش",
                value: formatFaDate(item.endDate),
                sub: formatEnDate(item.endDate),
              },
            ]
          : []),
        {
          label: "فصل",
          value: `فصل ${formatFaNumber(item.seasonNumber)}`,
        },
        {
          label: "تعداد قسمت",
          value: item.episodes ? formatEpisodes(item.episodes) : "اعلام نشده",
        },
        {
          label: "شبکه پخش",
          value: item.network,
          english: true,
        },
        {
          label: "فاز",
          value: `${phase.name} — ${phase.nameEn}`,
        },
        {
          label: "جایگاه در تایم‌لاین",
          value: `${kindLabel} ${formatFaNumber(position)} از ${formatFaNumber(titles.length)}`,
        },
        {
          label: "ضرورت تماشا",
          value: `${getImportanceLabel(item)} — ${importanceNotes[item.importance]}`,
        },
        {
          label: "نوع ساخت",
          value: getMediumLabel(item),
        },
        {
          label: "ساگا",
          value: saga ? saga.name : "—",
        },
      ]
    : [
        {
          label: "کارگردان",
          value: item.director,
          english: true,
        },
        {
          label: "تاریخ اکران",
          value: formatFaDate(item.releaseDate),
          sub: formatEnDate(item.releaseDate),
        },
        {
          label: "مدت زمان",
          value: item.runtime ? formatRuntime(item.runtime) : "اعلام نشده",
        },
        {
          label: "فاز",
          value: `${phase.name} — ${phase.nameEn}`,
        },
        {
          label: "جایگاه در تایم‌لاین",
          value: `${kindLabel} ${formatFaNumber(position)} از ${formatFaNumber(titles.length)}`,
        },
        {
          label: "ضرورت تماشا",
          value: `${getImportanceLabel(item)} — ${importanceNotes[item.importance]}`,
        },
        {
          label: "نوع ساخت",
          value: getMediumLabel(item),
        },
        {
          label: "ساگا",
          value: saga ? saga.name : "—",
        },
      ];

  const metaPills = series ? (
    <>
      <span className="detail-pill">
        <TvIcon aria-hidden="true" />
        فصل {formatFaNumber(item.seasonNumber)}
      </span>
      {item.episodes ? (
        <span className="detail-pill">{formatEpisodes(item.episodes)}</span>
      ) : null}
      <span className="detail-pill">{item.network}</span>
      {item.endDate ? (
        <span className="detail-pill">
          <CalendarIcon aria-hidden="true" />
          پایان {formatFaYear(item.endDate)}
        </span>
      ) : null}
    </>
  ) : item.runtime ? (
    <span className="detail-pill">
      <ClockIcon aria-hidden="true" />
      {formatRuntime(item.runtime)}
    </span>
  ) : null;

  return (
    <div className="detail-page">
      <div className="container">
        <nav className="breadcrumbs" aria-label="مسیر صفحه">
          <Link href="/">خانه</Link>
          <span aria-hidden="true">/</span>
          <Link href="/#timeline">تایم‌لاین</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{item.titleFa}</span>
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
              <Poster title={item} priority />
            </div>

            <div className="detail-hero__content">
              <div className="detail-kicker">
                <span className="detail-pill detail-pill--accent">
                  {phase.name} · {phase.nameEn}
                </span>
                {!series || !item.endDate ? (
                  <span className="detail-pill">{formatFaYear(item.releaseDate)}</span>
                ) : null}
                {metaPills}
                <span className={`detail-pill detail-pill--${item.importance}`}>
                  {getImportanceLabel(item)}
                </span>
                {item.medium === "animation" ? (
                  <span className="detail-pill detail-pill--animation">
                    {getMediumLabel(item)}
                  </span>
                ) : null}
                {isUpcoming ? (
                  <span className="detail-pill detail-pill--upcoming">
                    {series ? "انتشار آینده" : "اکران آینده"}
                  </span>
                ) : (
                  <span className="detail-pill">
                    {series ? "منتشرشده" : "اکران‌شده"}
                  </span>
                )}
              </div>

              <h1 className="detail-title-en" dir="ltr">
                {item.title}
              </h1>
              <p className="detail-title-fa">
                {item.titleFa}
                {series ? ` — فصل ${formatFaNumber(item.seasonNumber)}` : ""}
              </p>
              <p className="detail-lead">{item.synopsis}</p>

              {itemStones.length > 0 ? (
                <div className="detail-stones">
                  <span className="detail-stones__label">سنگ‌های بی‌نهایت در این اثر</span>
                  <ul className="detail-stones__list">
                    {itemStones.map((stone) => (
                      <li key={stone.id}>
                        <Link
                          className="detail-stones__chip"
                          href="/codex/infinity-stones"
                          title={`${stone.name} — ${stone.form}`}
                          style={{ "--stone": stone.color } as CSSProperties}
                        >
                          <StoneIcon id={stone.id} size={16} decorative />
                          <span>{stone.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="detail-actions">
                <WatchToggle slug={item.slug} kind={item.kind} />
                <Link className="btn btn--primary" href="/#timeline">
                  بازگشت به تایم‌لاین
                  <ArrowLeftIcon aria-hidden="true" />
                </Link>
                {previous ? (
                  <Link className="btn btn--ghost" href={getTitleHref(previous)}>
                    <ChevronRightIcon aria-hidden="true" />
                    اثر قبلی
                  </Link>
                ) : null}
                {next ? (
                  <Link className="btn btn--ghost" href={getTitleHref(next)}>
                    اثر بعدی
                    <ChevronLeftIcon aria-hidden="true" />
                  </Link>
                ) : null}
              </div>

              <dl className="detail-info">
                {infoItems.map((info) => (
                  <div className="detail-info__item" key={info.label}>
                    <dt className="detail-info__label">{info.label}</dt>
                    <dd
                      className={`detail-info__value${info.english ? " detail-info__value--en" : ""}`}
                    >
                      {info.value}
                      {info.sub ? (
                        <span className="detail-info__sub" dir="ltr">
                          {info.sub}
                        </span>
                      ) : null}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </header>

        {item.kind === "series" ? (
          <SeriesWatch
            slug={item.slug}
            seasonNumber={item.seasonNumber}
            episodes={item.episodes}
            upcoming={isUpcoming}
          />
        ) : null}

        <section className="detail-section" aria-labelledby="cast-title">
          <div className="detail-section__head">
            <div>
              <span className="eyebrow">CAST</span>
              <h2 className="detail-section__title" id="cast-title">
                بازیگران اصلی
              </h2>
            </div>
            <span className="detail-section__count">
              {formatFaNumber(item.cast.length)} نفر
            </span>
          </div>

          <div className="cast-grid">
            {item.cast.map((member) => (
              <article className="cast-card" key={`${member.name}-${member.character}`}>
                <CastAvatar member={member} />
                <div className="cast-card__body">
                  <Link className="cast-card__name" href={getPersonHref(member.name)}>
                    {member.name}
                  </Link>
                  <p className="cast-card__character">{member.character}</p>
                </div>
              </article>
            ))}
          </div>

          {creditedPhotos.length > 0 ? (
            <details className="cast-credits">
              <summary>منبع و مجوز عکس‌ها</summary>
              <ul>
                {creditedPhotos.map(({ member, photo }) => {
                  const unknown = photo.author === photo.license;
                  const license = photo.licenseUrl ? (
                    <a href={photo.licenseUrl} target="_blank" rel="noreferrer noopener">
                      {photo.license}
                    </a>
                  ) : (
                    photo.license
                  );

                  return (
                    <li key={member.name}>
                      {photo.source ? (
                        <a href={photo.source} target="_blank" rel="noreferrer noopener">
                          {member.name}
                        </a>
                      ) : (
                        member.name
                      )}
                      {` — ${photo.author}`}
                      {unknown ? null : "، "}
                      {unknown ? null : license}
                    </li>
                  );
                })}
              </ul>
              <p>
                عکس‌های ویکی‌مدیا کامانز با مجوز آزاد منتشر شده‌اند و اندازه‌شان برای نمایش در این
                صفحه تغییر کرده است.
              </p>
            </details>
          ) : null}
        </section>

        {codexEntities.length > 0 ? (
          <section className="detail-section" aria-labelledby="codex-title">
            <div className="detail-section__head">
              <div>
                <span className="eyebrow">CODEX</span>
                <h2 className="detail-section__title" id="codex-title">
                  در دانشنامه
                </h2>
              </div>
              <span className="detail-section__count">
                {formatFaNumber(codexEntities.length)} مدخل
              </span>
            </div>

            <div className="codex-related">
              {codexEntities.map((entity) => (
                <Link
                  className="codex-related__chip"
                  href={`/codex/${entity.slug}`}
                  key={entity.slug}
                >
                  <span>{kindLabels[entity.kind]}</span>
                  {entity.name}
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <section className="detail-section" aria-labelledby="title-nav-title">
          <div className="detail-section__head">
            <div>
              <span className="eyebrow">KEEP WATCHING</span>
              <h2 className="detail-section__title" id="title-nav-title">
                اثر قبلی و بعدی در تایم‌لاین
              </h2>
            </div>
          </div>

          <div className="film-nav">
            {previous ? (
              <Link className="film-nav__card" href={getTitleHref(previous)}>
                <div className="film-nav__poster">
                  <Poster title={previous} />
                </div>
                <span className="film-nav__body">
                  <span className="film-nav__label">
                    <ChevronRightIcon aria-hidden="true" />
                    {isSeries(previous) ? "سریال قبلی" : "فیلم قبلی"}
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
                  <span className="film-nav__title-fa">اثر قبلی وجود ندارد</span>
                </span>
              </div>
            )}

            {next ? (
              <Link className="film-nav__card" href={getTitleHref(next)}>
                <div className="film-nav__poster">
                  <Poster title={next} />
                </div>
                <span className="film-nav__body">
                  <span className="film-nav__label">
                    {isSeries(next) ? "سریال بعدی" : "فیلم بعدی"}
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
                  <span className="film-nav__title-fa">اثر بعدی وجود ندارد</span>
                </span>
              </div>
            )}
          </div>
        </section>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
