"use client";

import { useEffect, useRef } from "react";

/**
 * Pointer glow for the timeline. It is a viewport-sized light layer above the
 * cards, so the light is visible anywhere over the list and takes the accent
 * colour of the phase under the cursor.
 */
export function TimelineSpotlight() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const section = layer?.closest<HTMLElement>("#timeline");

    if (!layer || !section) {
      return;
    }

    if (window.matchMedia("(pointer: coarse)").matches) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let frame = 0;
    let clientX = 0;
    let clientY = 0;
    let accent = "";

    const paint = () => {
      frame = 0;
      layer.style.setProperty("--spot-x", `${clientX}px`);
      layer.style.setProperty("--spot-y", `${clientY}px`);
    };

    const onMove = (event: PointerEvent) => {
      const bounds = section.getBoundingClientRect();
      const inside = event.clientY >= bounds.top && event.clientY <= bounds.bottom;

      layer.classList.toggle("is-active", inside);

      if (!inside) {
        return;
      }

      clientX = event.clientX;
      clientY = event.clientY;

      const target = event.target instanceof Element ? event.target : null;
      const block = target?.closest<HTMLElement>(".phase-block");
      const next = block
        ? getComputedStyle(block).getPropertyValue("--accent").trim()
        : "";

      if (next && next !== accent) {
        accent = next;
        layer.style.setProperty("--spot-accent", next);
      }

      if (!frame) {
        frame = window.requestAnimationFrame(paint);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
      }

      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <div ref={layerRef} className="timeline-spotlight" aria-hidden="true" />;
}
