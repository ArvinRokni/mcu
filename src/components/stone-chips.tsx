"use client";

import type { CSSProperties } from "react";
import { StoneIcon } from "@/components/stone-icon";
import { useStoneWiki } from "@/components/stone-wiki";
import type { StoneInfo } from "@/data/stones";

/** The coloured stone chips on a title page. Each one opens its Wikipedia section. */
export function StoneChips({ stones }: { stones: StoneInfo[] }) {
  const { openStone } = useStoneWiki();

  if (stones.length === 0) {
    return null;
  }

  return (
    <div className="detail-stones">
      <span className="detail-stones__label">سنگ‌های بی‌نهایت در این اثر</span>
      <ul className="detail-stones__list">
        {stones.map((stone) => (
          <li key={stone.id}>
            <button
              type="button"
              className="detail-stones__chip"
              onClick={() => openStone(stone.id)}
              title={`${stone.name} در ویکی‌پدیا — ${stone.form}`}
              style={{ "--stone": stone.color } as CSSProperties}
            >
              <StoneIcon id={stone.id} size={16} decorative />
              <span>{stone.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
