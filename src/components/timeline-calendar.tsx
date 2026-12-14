"use client";

import { useEffect, useState } from "react";
import { formatFaNumber } from "@/lib/format";

type CalendarSnapshot = {
  year: string;
  phase: string;
  title: string;
  position: number;
  total: number;
};

/** Distance from the viewport top that still counts as "the card we are on". */
const activeLine = 178;

/**
 * A flip-calendar tile that follows the timeline: as you scroll the list the
 * year flips digit by digit, and the strip and caption show the active phase and
 * title. Decorative only — every value is already on the page.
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

      // The card we are reading is the first one still visible below the line.
      let active = items.length - 1;

      for (let index = 0; index < items.length; index += 1) {
        if (items[index].getBoundingClientRect().bottom > activeLine) {
          active = index;
          break;
        }
      }

      const node = items[active];
      const next: CalendarSnapshot = {
        year: node.dataset.calendarYear ?? "",
        phase: node.dataset.calendarPhase ?? "",
        title: node.dataset.calendarTitle ?? "",
        position: active + 1,
        total: items.length,
      };

      setSnapshot((current) =>
        current &&
        current.year === next.year &&
        current.phase === next.phase &&
        current.title === next.title &&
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
    <div className={`timeline-calendar${visible ? " is-visible" : ""}`} aria-hidden="true">
      {snapshot ? (
        <>
          <span className="timeline-calendar__strip" key={snapshot.phase}>
            {snapshot.phase}
          </span>
          <span className="timeline-calendar__digits" dir="ltr">
            {Array.from(snapshot.year).map((digit, index) => (
              <span className="flip-digit" key={index}>
                <span className="flip-digit__card" key={digit}>
                  {digit}
                </span>
              </span>
            ))}
          </span>
          <span className="timeline-calendar__title" key={snapshot.title}>
            {snapshot.title}
          </span>
          <span className="timeline-calendar__foot">
            <span className="timeline-calendar__bar">
              <span style={{ width: `${progress}%` }} />
            </span>
            <span className="timeline-calendar__pos">
              {formatFaNumber(snapshot.position)}/{formatFaNumber(snapshot.total)}
            </span>
          </span>
        </>
      ) : null}
    </div>
  );
}
