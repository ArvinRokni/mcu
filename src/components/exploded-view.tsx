"use client";

import { useId, useState, type CSSProperties } from "react";
import { LayersIcon } from "@/components/icons";
import type { EntityPart } from "@/data/codex/types";
import { formatFaNumber } from "@/lib/format";

type ExplodedViewProps = {
  name: string;
  nameEn: string;
  kindLabel: string;
  parts: EntityPart[];
};

/**
 * Schematic exploded view: the object sits in the middle and its parts are
 * spread on an ellipse. The button collapses everything back into the object,
 * so the drawing works with a single accessible toggle instead of hover.
 */
export function ExplodedView({ name, nameEn, kindLabel, parts }: ExplodedViewProps) {
  const [exploded, setExploded] = useState(true);
  const headingId = useId();

  const count = parts.length;

  return (
    <section className="exploded-section" aria-labelledby={headingId}>
      <div className="exploded-section__head">
        <div>
          <span className="eyebrow">EXPLODED VIEW</span>
          <h2 className="detail-section__title" id={headingId}>
            اجزا در یک نگاه
          </h2>
        </div>

        <button
          type="button"
          className="exploded-toggle"
          onClick={() => setExploded((value) => !value)}
          aria-pressed={exploded}
        >
          <LayersIcon aria-hidden="true" />
          {exploded ? "جمع‌کردن اجزا" : "بازکردن اجزا"}
        </button>
      </div>

      <div
        className="exploded"
        data-state={exploded ? "exploded" : "assembled"}
        style={{ "--count": count } as CSSProperties}
      >
        <div className="exploded__glow" aria-hidden="true" />

        <div className="exploded__core">
          <span className="exploded__core-kind">{kindLabel}</span>
          <strong className="exploded__core-name">{name}</strong>
          <span className="exploded__core-en">
            {nameEn}
          </span>
          <span className="exploded__core-count">{formatFaNumber(count)} جزء</span>
        </div>

        <ul className="exploded__parts">
          {parts.map((part, index) => {
            const angle = -90 + (index * 360) / Math.max(count, 1);
            const radians = (angle * Math.PI) / 180;

            return (
              <li
                className="exploded__part"
                key={`${part.name}-${index}`}
                style={
                  {
                    "--cx": Math.cos(radians).toFixed(4),
                    "--cy": Math.sin(radians).toFixed(4),
                    "--angle": `${angle}deg`,
                    "--delay": `${index * 40}ms`,
                  } as CSSProperties
                }
              >
                <span className="exploded__dot" aria-hidden="true">
                  {formatFaNumber(index + 1)}
                </span>
                <span className="exploded__part-name">{part.name}</span>
                {part.nameEn ? (
                  <span className="exploded__part-en">
                    {part.nameEn}
                  </span>
                ) : null}
                <span className="exploded__part-tag">{part.tag}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <ol className="exploded-legend">
        {parts.map((part, index) => (
          <li className="exploded-legend__row" key={`${part.name}-legend-${index}`}>
            <span className="exploded-legend__num" aria-hidden="true">
              {formatFaNumber(index + 1)}
            </span>
            <div>
              <p className="exploded-legend__name">
                {part.name}
                {part.nameEn ? (
                  <span className="exploded-legend__en" dir="ltr">
                    {part.nameEn}
                  </span>
                ) : null}
                <span className="exploded-legend__tag">{part.tag}</span>
              </p>
              <p className="exploded-legend__detail">{part.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
