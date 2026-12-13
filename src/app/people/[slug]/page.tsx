import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CreditExplorer, type CreditRow } from "@/components/credit-explorer";
import { castPhotos } from "@/data/cast-photos";
import { getCastNames, getPersonBySlug, hasFilmography } from "@/lib/filmography";
import { formatFaNumber } from "@/lib/format";
import { getTitleHref } from "@/lib/media";
import { getPersonSlug, googleNameUrl, imdbNameUrl } from "@/lib/people";
import { siteUrl } from "@/lib/site";

type PersonPageProps = {
  params: Promise<{ slug: string }>;
};

export const ensureStatic = "navigation";
// Unknown slugs wait for a static result (404), so navigation is not instant for them.
export const instant = false;

export function generateStaticParams() {
  return getCastNames().map((name) => ({ slug: getPersonSlug(name) }));
}

export async function generateMetadata({ params }: PersonPageProps): Promise<Metadata> {
  const { slug } = await params;
  const person = getPersonBySlug(slug);

  if (!person) {
    return { title: "بازیگر پیدا نشد" };
  }

  const roles = person.roles.map((role) => role.title.title);
  const description =
    roles.length > 0
      ? `${person.name} در ${roles.slice(0, 4).join("، ")}${roles.length > 4 ? " و آثار دیگر" : ""} دنیای سینمایی مارول به همراه کارنامهٔ کامل.`
      : `کارنامهٔ ${person.name} در دنیای سینمایی مارول و فیلم‌ها و سریال‌های دیگر.`;

  return {
    title: `${person.name} — بازیگران MCU`,
    description,
    alternates: { canonical: `/people/${person.slug}` },
    openGraph: {
      type: "profile",
      url: `/people/${person.slug}`,
      title: `${person.name} — بازیگران MCU`,
      description,
    },
    twitter: {
      card: "summary",
      title: `${person.name} — بازیگران MCU`,
      description,
    },
  };
}

export default async function PersonPage({ params }: PersonPageProps) {
  const { slug } = await params;
  const person = getPersonBySlug(slug);

  if (!person) {
    notFound();
  }

  const photo = castPhotos[person.name];
  const credits: CreditRow[] = person.credits.map((credit) => ({
    title: credit.title,
    year: credit.year,
    kind: credit.kind,
    site: credit.site.map((title) => ({
      href: getTitleHref(title),
      titleFa: title.titleFa,
    })),
  }));
  const knownFilmography = hasFilmography(person.name);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: person.name,
    url: `${siteUrl}/people/${person.slug}`,
    ...(person.wikipedia ? { sameAs: [person.wikipedia] } : {}),
    ...(person.roles.length > 0
      ? {
          performerIn: person.roles.map((role) => ({
            "@type": role.title.kind === "series" ? "TVSeries" : "Movie",
            name: role.title.title,
            characterName: role.character,
            url: `${siteUrl}${getTitleHref(role.title)}`,
          })),
        }
      : {}),
  };

  return (
    <main className="detail-page person-page">
      <script
        type="application/ld+json"
        // JSON.stringify keeps the payload deterministic and escaped.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="container">
        <nav className="breadcrumbs" aria-label="مسیر صفحه">
          <Link href="/">تایم‌لاین</Link>
          <span aria-hidden="true">/</span>
          <span>بازیگران</span>
        </nav>

        <header className="person-hero">
          <div className="person-hero__bg" aria-hidden="true" />
          <div className="person-hero__photo">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- local free-licensed cast photo.
              <img src={`/cast/${photo.file}`} alt={person.name} />
            ) : (
              <span>{person.name.slice(0, 1)}</span>
            )}
          </div>

          <div className="person-hero__body">
            <span className="eyebrow">CAST MEMBER</span>
            <h1 className="person-title">{person.name}</h1>
            <p className="detail-lead">
              {person.roles.length > 0
                ? (() => {
                    const characters = [...new Set(person.roles.map((role) => role.character))];
                    const shown = characters.slice(0, 3).join("، ");
                    const more = characters.length > 3 ? " و نقش‌های دیگر" : "";
                    return `در ${formatFaNumber(person.roles.length)} اثر از تایم‌لاین، در نقش ${shown}${more}.`;
                  })()
                : "در آثار حاضر در این تایم‌لاین نقشی ندارد."}
            </p>

            <ul className="person-links">
              <li>
                <a href={googleNameUrl(person.name)} target="_blank" rel="noreferrer noopener">
                  جست‌وجو در گوگل
                </a>
              </li>
              <li>
                <a href={imdbNameUrl(person.name)} target="_blank" rel="noreferrer noopener">
                  IMDb
                </a>
              </li>
              {person.wikipedia ? (
                <li>
                  <a href={person.wikipedia} target="_blank" rel="noreferrer noopener">
                    ویکی‌پدیا
                  </a>
                </li>
              ) : null}
            </ul>

            {photo ? (
              <p className="person-photo-credit">
                عکس:{" "}
                {photo.source ? (
                  <a href={photo.source} target="_blank" rel="noreferrer noopener">
                    {photo.author}
                  </a>
                ) : (
                  photo.author
                )}
                {` — ${photo.license}`}
              </p>
            ) : null}
          </div>
        </header>

        <section className="detail-section" aria-labelledby="roles-title">
          <div className="detail-section__head">
            <div>
              <span className="eyebrow">ON THIS SITE</span>
              <h2 className="detail-section__title" id="roles-title">
                نقش‌ها در این تایم‌لاین
              </h2>
            </div>
            <span className="detail-section__count">
              {formatFaNumber(person.roles.length)} اثر
            </span>
          </div>

          {person.roles.length > 0 ? (
            <div className="cast-grid">
              {person.roles.map((role) => (
                <Link
                  className="cast-card"
                  href={getTitleHref(role.title)}
                  key={`${role.title.slug}-${role.character}`}
                >
                  <div className="cast-card__body">
                    <p className="cast-card__name">{role.title.title}</p>
                    <p className="cast-card__character">
                      {role.character} · {role.title.titleFa}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="credit-empty">این بازیگر در تایم‌لاین فعلی نقشی ندارد.</p>
          )}
        </section>

        <section className="detail-section" aria-labelledby="credits-title">
          <div className="detail-section__head">
            <div>
              <span className="eyebrow">FILMOGRAPHY</span>
              <h2 className="detail-section__title" id="credits-title">
                کارنامه
              </h2>
            </div>
            <span className="detail-section__count">
              {formatFaNumber(credits.length)} اثر
            </span>
          </div>

          {knownFilmography ? (
            <>
              <p className="credit-note">
                فیلم‌ها و سریال‌های این فهرست از جدول‌های کارنامهٔ ویکی‌پدیای انگلیسی
                ({person.source}) برداشته شده‌اند. عنوان‌هایی که در این سایت هستیم با
                صفحهٔ خودمان و بقیه با جست‌وجوی گوگل و IMDb باز می‌شوند.
              </p>
              <CreditExplorer credits={credits} />
            </>
          ) : (
            <div className="credit-empty">
              <p>
                برای این بازیگر در ویکی‌پدیای انگلیسی جدول کارنامه‌ای پیدا نشد؛ پس تنها
                همان {formatFaNumber(person.roles.length)} اثری که در این سایت هست، فهرست
                شده است.
              </p>
              <p className="credit-empty__links">
                کارنامهٔ کامل را در{" "}
                <a href={googleNameUrl(person.name)} target="_blank" rel="noreferrer noopener">
                  گوگل
                </a>{" "}
                و{" "}
                <a href={imdbNameUrl(person.name)} target="_blank" rel="noreferrer noopener">
                  IMDb
                </a>{" "}
                ببینید.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
