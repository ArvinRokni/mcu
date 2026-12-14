"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { BookIcon, ExternalIcon, XIcon } from "@/components/icons";
import { StoneIcon } from "@/components/stone-icon";
import { stoneById, type StoneId } from "@/data/stones";

interface StoneWikiContextValue {
  /** Opens the Wikipedia reader for one stone. */
  openStone: (id: StoneId) => void;
}

const StoneWikiContext = createContext<StoneWikiContextValue | null>(null);

export function useStoneWiki() {
  const context = useContext(StoneWikiContext);

  if (!context) {
    throw new Error("useStoneWiki must be used inside StoneWikiProvider");
  }

  return context;
}

/**
 * A lightweight reader that shows the stone's Wikipedia section in an iframe,
 * so the page keeps its own theme instead of sending people away. The frame is
 * only built after a stone is clicked, and the header always offers the plain
 * page in a new tab in case the embed is blocked or the reader needs a login.
 */
export function StoneWikiProvider({ children }: { children: ReactNode }) {
  const [stoneId, setStoneId] = useState<StoneId | null>(null);
  const [loading, setLoading] = useState(true);
  const closeButton = useRef<HTMLButtonElement | null>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  const openStone = useCallback((id: StoneId) => {
    previousFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setLoading(true);
    setStoneId(id);
  }, []);

  const close = useCallback(() => {
    setStoneId(null);
    previousFocus.current?.focus();
    previousFocus.current = null;
  }, []);

  const stone = stoneId ? stoneById[stoneId] : null;

  useEffect(() => {
    if (!stone) {
      return;
    }

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
    };

    document.addEventListener("keydown", handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => closeButton.current?.focus(), 30);

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [stone, close]);

  return (
    <StoneWikiContext.Provider value={{ openStone }}>
      {children}
      {stone
        ? createPortal(
            <div
              className="stone-wiki"
              onClick={(event) => {
                if (event.target === event.currentTarget) {
                  close();
                }
              }}
            >
              <div
                className="stone-wiki__panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="stone-wiki-title"
              >
                <header className="stone-wiki__bar">
                  <span
                    className="stone-wiki__gem"
                    style={{ "--stone": stone.color } as CSSProperties}
                  >
                    <StoneIcon id={stone.id} size={18} decorative />
                  </span>
                  <div className="stone-wiki__heading">
                    <h2 id="stone-wiki-title">{stone.name}</h2>
                    <span className="stone-wiki__en" dir="ltr">
                      {stone.nameEn}
                    </span>
                  </div>
                  <a
                    className="stone-wiki__action"
                    href={`/codex/${stone.slug}`}
                    title={`مدخل ${stone.name} در دانشنامه`}
                  >
                    <BookIcon />
                    <span>دانشنامه</span>
                  </a>
                  <a
                    className="stone-wiki__action stone-wiki__action--external"
                    href={stone.wiki}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="باز کردن صفحهٔ کامل در ویکی‌پدیا"
                  >
                    <ExternalIcon />
                    <span>صفحهٔ کامل</span>
                  </a>
                  <button
                    ref={closeButton}
                    type="button"
                    className="stone-wiki__close"
                    onClick={close}
                    aria-label="بستن"
                  >
                    <XIcon />
                  </button>
                </header>
                <div className="stone-wiki__frame">
                  {loading ? (
                    <p className="stone-wiki__loading">در حال بارگذاری ویکی‌پدیا…</p>
                  ) : null}
                  <iframe
                    key={stone.id}
                    src={stone.wiki}
                    title={`${stone.name} در ویکی‌پدیا`}
                    onLoad={() => setLoading(false)}
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </StoneWikiContext.Provider>
  );
}
