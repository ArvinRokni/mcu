"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { formatFaNumber } from "@/lib/format";

type CalendarSnapshot = {
  year: string;
  phase: string;
  title: string;
  accent: string;
  position: number;
  total: number;
};

type FlipState = {
  current: string;
  previous: string | null;
  flip: number;
};

/** Phase accents never change at runtime, so measuring each block once is enough. */
const accentCache = new WeakMap<Element, string>();

function readAccent(node: HTMLElement): string {
  const block = node.closest(".phase-block");

  if (!block) {
    return "var(--mcu-red)";
  }

  const cached = accentCache.get(block);

  if (cached) {
    return cached;
  }

  const accent = getComputedStyle(block).getPropertyValue("--accent").trim();
  const resolved = accent || "var(--mcu-red)";
  accentCache.set(block, resolved);

  return resolved;
}

/**
 * One digit of the year. The outgoing glyph flips away while the incoming one
 * flips in, so a changed digit reads as a split-flap rather than a swap.
 */
function FlipDigit({ digit }: { digit: string }) {
  const [state, setState] = useState<FlipState>({
    current: digit,
    previous: null,
    flip: 0,
  });

  // Adjusting state during render keeps the outgoing glyph mounted for the
  // length of the flip; an effect would have already painted the new digit.
  if (state.current !== digit) {
    setState({
      current: digit,
      previous: state.current,
      flip: state.flip + 1,
    });
  }

  return (
    <span className="flip-digit">
      {state.previous === null ? null : (
        <span className="flip-digit__card flip-digit__card--out" key={`out-${state.flip}`}>
          {state.previous}
        </span>
      )}
      <span className="flip-digit__card flip-digit__card--in" key={`in-${state.flip}`}>
        {state.current}
      </span>
    </span>
  );
}

/**
 * A split-flap year marker pinned to the middle of the viewport beside the
 * timeline: as you scroll the list, the year flips digit by digit and the phase,
 * title and progress follow. Decorative only — every value is already on the page.
 */
export function TimelineCalendar() {
  const [snapshot, setSnapshot] = useState<CalendarSnapshot | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    let disposed = false;

    const update = () => {
      frame = 0;

      const section = document.getElementById("timeline");
      const items = section
        ? Array.from(section.querySelectorAll<HTMLElement>(".timeline-item"))
        : [];

      if (!section || items.length === 0) {
        setVisible(false);
        return;
      }

      const first = items[0].getBoundingClientRect();
      const last = items[items.length - 1].getBoundingClientRect();
      const inList = first.top < window.innerHeight - 140 && last.bottom > 140;

      setVisible(inList);

      if (!inList) {
        return;
      }

      // The marker sits at the middle of the viewport, so it follows the card
      // that is crossing that line: the first one whose bottom is still below it.
      const readingLine = window.innerHeight / 2;
      let active = items.length - 1;

      for (let index = 0; index < items.length; index += 1) {
        if (items[index].getBoundingClientRect().bottom > readingLine) {
          active = index;
          break;
        }
      }

      const node = items[active];
      const next: CalendarSnapshot = {
        year: node.dataset.calendarYear ?? "",
        phase: node.dataset.calendarPhase ?? "",
        title: node.dataset.calendarTitle ?? "",
        accent: readAccent(node),
        position: active + 1,
        total: items.length,
      };

      setSnapshot((current) =>
        current &&
        current.year === next.year &&
        current.phase === next.phase &&
        current.title === next.title &&
        current.accent === next.accent &&
        current.position === next.position &&
        current.total === next.total
          ? current
          : next,
      );
    };

    const schedule = () => {
      if (frame || disposed) {
        return;
      }

      frame = window.requestAnimationFrame(update);
    };

    update();
    void document.fonts?.ready.then(schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    // Filters re-render the list, so re-measure whenever its children change.
    // The widget lives inside #timeline too, so skip its own mutations.
    const section = document.getElementById("timeline");
    const observer = section
      ? new MutationObserver((records) => {
          const ownChange = records.every((record) => {
            const target =
              record.target instanceof Element
                ? record.target
                : record.target.parentElement;

            return Boolean(target?.closest(".timeline-calendar"));
          });

          if (!ownChange) {
            schedule();
          }
        })
      : null;

    if (section && observer) {
      observer.observe(section, {
        childList: true,
        subtree: true,
        characterData: true,
        // The toolbar collapses into a shorter pinned bar, which shifts the
        // whole list; re-measure when that class flips.
        attributes: true,
        attributeFilter: ["class", "style"],
      });
    }

    return () => {
      disposed = true;

      if (frame) {
        window.cancelAnimationFrame(frame);
      }

      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
    };
  }, []);

  const progress = snapshot
    ? Math.round((snapshot.position / Math.max(1, snapshot.total)) * 100)
    : 0;

  return (
    <div
      className={`timeline-calendar${visible ? " is-visible" : ""}`}
      style={{ "--cal-accent": snapshot?.accent ?? "var(--mcu-red)" } as CSSProperties}
      aria-hidden="true"
    >
      {snapshot ? (
        <>
          <span className="timeline-calendar__phase" key={snapshot.phase}>
            <span className="timeline-calendar__dot" />
            {snapshot.phase}
          </span>
          <span className="timeline-calendar__digits" dir="ltr">
            {Array.from(snapshot.year).map((digit, index) => (
              <FlipDigit key={index} digit={digit} />
            ))}
          </span>
          <span className="timeline-calendar__title" key={snapshot.title}>
            {snapshot.title}
          </span>
          <span className="timeline-calendar__bar">
            <span style={{ width: `${progress}%` }} />
          </span>
          <span className="timeline-calendar__pos">
            {formatFaNumber(snapshot.position)} از {formatFaNumber(snapshot.total)}
          </span>
        </>
      ) : null}
    </div>
  );
}
