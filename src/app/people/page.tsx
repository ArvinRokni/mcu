import type { Metadata } from "next";
import Link from "next/link";
import { CastAvatar } from "@/components/cast-avatar";
import { getCastNames, getRolesOf } from "@/lib/filmography";
import { formatFaNumber } from "@/lib/format";
import { getPersonHref } from "@/lib/people";

export const metadata: Metadata = {
  title: "بازیگران دنیای سینمایی مارول",
  description:
    "فهرست بازیگران تایم‌لاین MCU با نقش‌هایشان در سایت و کارنامهٔ کامل فیلم‌ها و سریال‌هایشان.",
  alternates: { canonical: "/people" },
};

export default function PeoplePage() {
  const names = getCastNames();

  return (
    <main className="detail-page">
      <div className="container">
        <nav className="breadcrumbs" aria-label="مسیر صفحه">
          <Link href="/">خانه</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">بازیگران</span>
        </nav>

        <header className="person-hero">
          <div className="person-hero__bg" aria-hidden="true" />
          <div className="person-hero__body">
            <span className="eyebrow">CAST</span>
            <h1 className="person-title">بازیگران</h1>
            <p className="detail-lead">
              {formatFaNumber(names.length)} بازیگر از تایم‌لاین؛ روی هر نام بزنید تا
              نقش‌هایش در این سایت و کارنامهٔ کاملش را ببینید.
            </p>
          </div>
        </header>

        <section className="detail-section" aria-label="فهرست بازیگران">
          <div className="cast-grid">
            {names.map((name) => {
              const roles = getRolesOf(name);

              return (
                <Link className="cast-card" href={getPersonHref(name)} key={name}>
                  <CastAvatar member={{ name, character: roles[0]?.character ?? "" }} />
                  <div className="cast-card__body">
                    <span className="cast-card__name">{name}</span>
                    <p className="cast-card__character">
                      {roles[0]?.character ?? "—"}
                      {roles.length > 1 ? ` +${formatFaNumber(roles.length - 1)}` : ""}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
