import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CodexScene } from "@/components/codex-scene";
import { getEntitiesForTitle, getEntityBySlug, getEntityTitles, getPartPeople, getRelated, entities, kindLabels } from "@/data/codex";
import { getPhaseByNumber } from "@/data/phases";
import { getPerson } from "@/lib/filmography";
import { formatFaNumber, formatFaYear } from "@/lib/format";
import { getTitleHref, isSeries } from "@/lib/media";
import { getPersonHref } from "@/lib/people";
import { siteUrl } from "@/lib/site";

type CodexPageProps = {
  params: Promise<{ slug: string }>;
};

export const ensureStatic = "navigation";
// Unknown slugs wait for a static result (404), so navigation is not instant for them.
export const instant = false;

export function generateStaticParams() {
  return entities.map((entity) => ({ slug: entity.slug }));
}

export async function generateMetadata({ params }: CodexPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entity = getEntityBySlug(slug);

  if (!entity) {
    return { title: "مدخل پیدا نشد" };
  }

  const kind = kindLabels[entity.kind];
  const description = `${entity.name} (${entity.nameEn}) — ${entity.tagline} ${entity.summary}`.slice(
    0,
    300,
  );

  return {
    title: `${entity.name} — دانشنامهٔ MCU`,
    description,
    alternates: { canonical: `/codex/${entity.slug}` },
    openGraph: {
      type: "article",
      url: `/codex/${entity.slug}`,
      title: `${entity.name} — ${kind} در دانشنامهٔ MCU`,
      description,
    },
    twitter: {
      card: "summary",
      title: `${entity.name} — دانشنامهٔ MCU`,
      description,
    },
  };
}

export default async function CodexEntityPage({ params }: CodexPageProps) {
  const { slug } = await params;
  const entity = getEntityBySlug(slug);

  if (!entity) {
    notFound();
  }

  const titles = getEntityTitles(entity);
  const related = getRelated(entity);
  const otherEntities = titles.flatMap((title) =>
    getEntitiesForTitle(title.slug).filter((item) => item.slug !== entity.slug),
  );
  const companions = [...new Map(otherEntities.map((item) => [item.slug, item])).values()].slice(0, 8);
  const kind = kindLabels[entity.kind];
  const actor = entity.actor ? getPerson(entity.actor) : undefined;
  const sceneParts = entity.parts.map((part) => ({ ...part, people: getPartPeople(entity, part) }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Thing",
    name: entity.name,
    alternateName: entity.nameEn,
    description: entity.summary,
    url: `${siteUrl}/codex/${entity.slug}`,
    subjectOf: titles.map((title) => ({
      "@type": isSeries(title) ? "TVSeries" : "Movie",
      name: title.title,
      url: `${siteUrl}${getTitleHref(title)}`,
    })),
  };

  return (
    <main className="detail-page codex-page">
      <script
        type="application/ld+json"
        // JSON.stringify keeps the payload deterministic and escaped.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="container">
        <nav className="breadcrumbs" aria-label="مسیر صفحه">
          <Link href="/">خانه</Link>
          <span aria-hidden="true">/</span>
          <Link href="/codex">دانشنامه</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{entity.name}</span>
        </nav>

        <header className="person-hero codex-hero">
          <div className="person-hero__bg" aria-hidden="true" />
          <div className="person-hero__body">
            <span className="eyebrow">CODEX · {entity.kind.toUpperCase()}</span>
            <h1 className="person-title">{entity.name}</h1>
            <p className="codex-hero__en">{entity.nameEn}</p>
            {entity.alias ? <span className="detail-pill detail-pill--accent">{entity.alias}</span> : null}
            <p className="detail-lead">{entity.tagline}</p>
            <p className="codex-hero__summary">{entity.summary}</p>

            <ul className="person-links">
              {actor ? (
                <li>
                  <Link href={getPersonHref(actor.name)}>صفحهٔ {actor.name}</Link>
                </li>
              ) : null}
              {titles.length > 0 ? (
                <li>
                  <a href="#appearances">{formatFaNumber(titles.length)} اثر در تایم‌لاین</a>
                </li>
              ) : null}
              <li>
                <Link href="/codex">همهٔ مدخل‌ها</Link>
              </li>
            </ul>
          </div>
        </header>

        <CodexScene
          slug={entity.slug}
          name={entity.name}
          nameEn={entity.nameEn}
          kind={entity.kind}
          kindLabel={kind}
          parts={sceneParts}
        />

        <section className="detail-section" aria-labelledby="codex-facts">
          <div className="detail-section__head">
            <div>
              <span className="eyebrow">FACTS</span>
              <h2 className="detail-section__title" id="codex-facts">
                ویژگی‌ها
              </h2>
            </div>
            <span className="detail-section__count">{kind}</span>
          </div>

          <dl className="codex-facts">
            {entity.facts.map((fact) => (
              <div className="codex-facts__row" key={fact.label}>
                <dt>{fact.label}</dt>
                <dd className={fact.english ? "codex-facts__en" : undefined} dir={fact.english ? "ltr" : undefined}>
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="detail-section" id="appearances" aria-labelledby="codex-appearances">
          <div className="detail-section__head">
            <div>
              <span className="eyebrow">ON THIS SITE</span>
              <h2 className="detail-section__title" id="codex-appearances">
                در چه آثاری دیده می‌شود
              </h2>
            </div>
            <span className="detail-section__count">{formatFaNumber(titles.length)} اثر</span>
          </div>

          {titles.length > 0 ? (
            <div className="codex-titles">
              {titles.map((title) => {
                const phase = getPhaseByNumber(title.phase);

                return (
                  <Link className="codex-title" href={getTitleHref(title)} key={title.slug}>
                    <span className="codex-title__year">{formatFaYear(title.releaseDate)}</span>
                    <span className="codex-title__name">{title.titleFa}</span>
                    <span className="codex-title__en">{title.title}</span>
                    <span className="codex-title__meta">
                      {isSeries(title) ? "سریال" : "فیلم"}
                      {phase ? ` · ${phase.name}` : ""}
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="credit-empty">
              هنوز اثری برای این مدخل در تایم‌لاین ثبت نشده است. به‌زودی با اضافه‌شدن عنوان‌های
              بیرون از MCU کامل می‌شود.
            </p>
          )}
        </section>

        {related.length > 0 || companions.length > 0 ? (
          <section className="detail-section" aria-labelledby="codex-related">
            <div className="detail-section__head">
              <div>
                <span className="eyebrow">CONNECTIONS</span>
                <h2 className="detail-section__title" id="codex-related">
                  مرتبط با این مدخل
                </h2>
              </div>
            </div>

            <div className="codex-related">
              {related.map((item) => (
                <Link className="codex-related__chip" href={`/codex/${item.slug}`} key={item.slug}>
                  <span>{kindLabels[item.kind]}</span>
                  {item.name}
                </Link>
              ))}
              {companions.map((item) => (
                <Link className="codex-related__chip" href={`/codex/${item.slug}`} key={`co-${item.slug}`}>
                  <span>{kindLabels[item.kind]}</span>
                  {item.name}
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
