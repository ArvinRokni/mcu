import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowLeftIcon } from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { titles } from "@/data/titles";
import { phases, sagas } from "@/data/phases";
import { formatFaNumber } from "@/lib/format";

const sagaStyles: Record<string, { accent: string; soft: string; watermark: string }> = {
  infinity: { accent: "#f5c451", soft: "rgba(245, 196, 81, 0.14)", watermark: "I" },
  multiverse: { accent: "#a78bfa", soft: "rgba(167, 139, 250, 0.14)", watermark: "M" },
};

export function SagaOverview() {
  return (
    <section className="section" id="sagas" aria-labelledby="sagas-title">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">SAGAS &amp; PHASES</span>
          <h2 className="section-title" id="sagas-title">
            دو ساگا، شش فاز، یک جهان
          </h2>
          <p className="section-lead">
            دنیای سینمایی مارول در قالب ساگاها روایت می‌شود؛ هر ساگا چند فاز را در بر
            می‌گیرد و فیلم‌ها و سریال‌ها به ترتیب انتشار، داستان را پیش می‌برند.
          </p>
        </div>

        <Reveal>
          <div className="sagas-grid">
            {sagas.map((saga) => {
              const style = sagaStyles[saga.id] ?? sagaStyles.infinity;
              const sagaPhases = phases.filter((phase) => saga.phases.includes(phase.number));
              const sagaTitles = titles.filter((item) => saga.phases.includes(item.phase));
              const sagaMovies = sagaTitles.filter((item) => item.kind === "movie").length;
              const sagaSeries = sagaTitles.length - sagaMovies;

              return (
                <article
                  key={saga.id}
                  className="saga-card"
                  style={
                    {
                      "--saga-accent": style.accent,
                      "--saga-soft": style.soft,
                    } as CSSProperties
                  }
                >
                  <span className="saga-card__watermark" aria-hidden="true">
                    {style.watermark}
                  </span>
                  <div className="saga-card__top">
                    <div>
                      <span className="saga-card__kicker">{saga.nameEn}</span>
                      <h3 className="saga-card__title">{saga.name}</h3>
                    </div>
                    <span className="saga-card__years">{saga.years}</span>
                  </div>
                  <p className="saga-card__desc">{saga.description}</p>
                  <div className="saga-card__phases">
                    {sagaPhases.map((phase) => (
                      <Link
                        key={phase.number}
                        className="phase-pill"
                        href={`#phase-${phase.number}`}
                        style={{ "--accent": phase.accent } as CSSProperties}
                      >
                        {phase.name}
                      </Link>
                    ))}
                  </div>
                  <div className="saga-card__footer">
                    <span className="saga-card__count">
                      <strong>{formatFaNumber(sagaMovies)}</strong> فیلم
                      {sagaSeries > 0 ? (
                        <>
                          {" · "}
                          <strong>{formatFaNumber(sagaSeries)}</strong> سریال
                        </>
                      ) : null}
                    </span>
                    <Link className="saga-card__cta" href="#timeline">
                      دیدن تایم‌لاین
                      <ArrowLeftIcon aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}

            <article
              className="saga-card saga-card--wide"
              style={
                {
                  "--saga-accent": "#f5c451",
                  "--saga-soft": "rgba(245, 196, 81, 0.14)",
                } as CSSProperties
              }
            >
              <span className="saga-card__watermark" aria-hidden="true">
                X
              </span>
              <div className="saga-card__content">
                <span className="saga-card__kicker">The Mutant Saga</span>
                <h3 className="saga-card__title">ساگای جهش‌یافته‌ها</h3>
                <p className="saga-card__desc">
                  پس از پایان ساگای چندجهانی، ایکس‌من و جهش‌یافته‌ها وارد دنیای سینمایی
                  مارول می‌شوند؛ فصلی تازه که هنوز فیلم‌هایش رسماً اعلام نشده است.
                </p>
              </div>
              <span className="saga-card__badge">{formatFaNumber(0)} اثر اعلام‌شده</span>
            </article>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
