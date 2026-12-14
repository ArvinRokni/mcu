"use client";

import { useEffect, useRef } from "react";

/**
 * Pointer glow for the timeline: follows the cursor and takes the accent colour
 * of the phase under it, so the light matches where you are in the list.
 */
export function TimelineSpotlight() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const host = layer?.parentElement;

    if (!layer || !host) {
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

    const paint = () => {
      frame = 0;
      const rect = host.getBoundingClientRect();
      layer.style.setProperty("--spot-x", `${clientX - rect.left}px`);
      layer.style.setProperty("--spot-y", `${clientY - rect.top}px`);
    };

    const onMove = (event: PointerEvent) => {
      clientX = event.clientX;
      clientY = event.clientY;

      const target = event.target instanceof Element ? event.target : null;
      const block = target?.closest<HTMLElement>(".phase-block");
      const accent = block
        ? getComputedStyle(block).getPropertyValue("--accent").trim()
        : "";

      if (accent) {
        layer.style.setProperty("--spot-accent", accent);
      }

      layer.classList.add("is-active");

      if (!frame) {
        frame = window.requestAnimationFrame(paint);
      }
    };

    const onLeave = () => {
      layer.classList.remove("is-active");
    };

    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerleave", onLeave);

    return () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
      }

      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <div ref={layerRef} className="timeline-spotlight" aria-hidden="true" />;
}
