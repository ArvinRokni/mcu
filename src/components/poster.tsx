"use client";

import { useState, type CSSProperties } from "react";
import type { Film } from "@/data/types";
import { formatYear, hashString } from "@/lib/format";

const phaseHues: Record<number, number> = {
  1: 356,
  2: 36,
  3: 265,
  4: 174,
  5: 344,
  6: 42,
};

function titleClass(title: string): string {
  if (title.length > 30) {
    return "poster__title poster__title--xlong";
  }

  if (title.length > 18) {
    return "poster__title poster__title--long";
  }

  return "poster__title";
}

export function Poster({
  film,
  className,
  priority = false,
}: {
  film: Film;
  className?: string;
  priority?: boolean;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const hue = (phaseHues[film.phase] + (hashString(film.slug) % 28) - 14 + 360) % 360;
  const monogram = film.title.replace(/^(the|a|an)\s+/i, "").slice(0, 1).toUpperCase();
  const hasImage = Boolean(film.poster) && !imageFailed;
  const style = { "--hue": String(hue) } as CSSProperties;

  return (
    <div className={`poster ${className ?? ""}`} style={style}>
      {hasImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- poster URLs are optional external assets with a graceful fallback.
        <img
          className="poster__img"
          src={film.poster}
          alt={`پوستر فیلم ${film.titleFa}`}
          loading={priority ? "eager" : "lazy"}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <>
          <div className="poster__art" />
          <div className="poster__grid" />
          <div className="poster__rings" />
          <span className="poster__letter" aria-hidden="true">
            {monogram}
          </span>
          <div className="poster__content">
            <div className="poster__top">
              <span>MCU</span>
              <span className="poster__phase">PHASE {film.phase}</span>
            </div>
            <div className="poster__middle">
              <span className={titleClass(film.title)} dir="ltr">
                {film.title}
              </span>
              <span className="poster__rule" />
            </div>
            <div className="poster__bottom">
              <span className="poster__year">{formatYear(film.releaseDate)}</span>
              <span className="poster__label">Marvel Studios</span>
            </div>
          </div>
        </>
      )}
      <span className="poster__shine" aria-hidden="true" />
    </div>
  );
}
