import type { Metadata } from "next";
import Link from "next/link";
import { CodexExplorer, type CodexListItem } from "@/components/codex-explorer";
import { codexCounts, entities, getEntityTitles } from "@/data/codex";
import { formatFaNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "دانشنامهٔ دنیای مارول — قهرمان‌ها، اشیا و مکان‌ها",
  description:
    "دانشنامهٔ تصویری MCU: قهرمان‌ها و ضدقهرمان‌ها با لباس و تجهیزاتشان، سلاح‌ها، اشیای مهم و مکان‌ها؛ هر مدخل با نمایش بازشدهٔ اجزا و فهرست آثاری که در آن‌ها دیده می‌شود.",
  alternates: { canonical: "/codex" },
  openGraph: {
    type: "website",
    url: "/codex",
    title: "دانشنامهٔ دنیای مارول",
    description:
      "قهرمان‌ها، ضدقهرمان‌ها، تجهیزات، اشیای مهم و مکان‌های MCU با جزئیات لباس و سلاح و نمایش بازشدهٔ اجزا.",
  },
};

export default function CodexPage() {
  const counts = codexCounts();
  const items: CodexListItem[] = entities.map((entity) => ({
    slug: entity.slug,
    kind: entity.kind,
    name: entity.name,
    nameEn: entity.nameEn,
    ...(entity.alias ? { alias: entity.alias } : {}),
    tagline: entity.tagline,
    titles: getEntityTitles(entity).length,
    ...(entity.actor ? { actor: entity.actor } : {}),
  }));

  return (
    <main className="detail-page">
      <div className="container">
        <nav className="breadcrumbs" aria-label="مسیر صفحه">
          <Link href="/">خانه</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">دانشنامه</span>
        </nav>

        <header className="person-hero codex-hero">
          <div className="person-hero__bg" aria-hidden="true" />
          <div className="person-hero__body">
            <span className="eyebrow">CODEX</span>
            <h1 className="person-title">دانشنامهٔ دنیای مارول</h1>
            <p className="detail-lead">
              {formatFaNumber(entities.length)} مدخل شامل {formatFaNumber(counts.hero)} قهرمان،{" "}
              {formatFaNumber(counts.villain)} ضدقهرمان،{" "}
              {formatFaNumber(counts.gear + counts.artifact)} تجهیز و شیء مهم و{" "}
              {formatFaNumber(counts.location)} مکان. هر مدخل لباس، سلاح و اجزای اصلی‌اش را
              جداگانه نشان می‌دهد و می‌گوید در چه آثاری دیده می‌شود.
            </p>
            <ul className="person-links">
              <li>
                <Link href="/#timeline">رفتن به تایم‌لاین</Link>
              </li>
              <li>
                <Link href="/people">بازیگران</Link>
              </li>
            </ul>
          </div>
        </header>

        <section className="detail-section" aria-label="مدخل‌های دانشنامه">
          <CodexExplorer items={items} />
        </section>
      </div>
    </main>
  );
}
