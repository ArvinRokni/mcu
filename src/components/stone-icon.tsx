import type { CSSProperties } from "react";
import { stoneById, type StoneId } from "@/data/stones";

interface StoneIconProps {
  id: StoneId;
  size?: number;
  /** Hide it from screen readers when the name is printed next to it. */
  decorative?: boolean;
}

/**
 * A tiny faceted gem in the stone's own colour. Drawn inline so it stays sharp
 * at 14px and needs no image file.
 */
export function StoneIcon({ id, size = 16, decorative = false }: StoneIconProps) {
  const stone = stoneById[id];

  return (
    <svg
      className="stone-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{ "--stone": stone.color } as CSSProperties}
      role={decorative ? "presentation" : "img"}
      aria-hidden={decorative ? "true" : undefined}
      aria-label={decorative ? undefined : stone.name}
    >
      {decorative ? null : <title>{stone.name}</title>}
      <path d="M7 3h10l4 5.2L12 21.4 3 8.2 7 3Z" fill="var(--stone)" />
      <path d="M7 3h10l4 5.2H3L7 3Z" fill="#fff" opacity=".3" />
      <path d="M12 8.2v13.2L3 8.2h9Z" fill="#000" opacity=".22" />
      <path d="M12 8.2v13.2l9-13.2h-9Z" fill="#000" opacity=".1" />
      <path
        d="M7 3l5 5.2L17 3M3 8.2h18"
        fill="none"
        stroke="#fff"
        strokeOpacity=".38"
        strokeWidth=".7"
      />
    </svg>
  );
}
