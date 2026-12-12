"use client";

import { useWatch } from "@/components/watch-provider";
import { WatchToggle } from "@/components/watch-toggle";
import { formatFaNumber } from "@/lib/format";

interface SeriesWatchProps {
  slug: string;
  seasonNumber: number;
  episodes?: number;
  upcoming: boolean;
}

export function SeriesWatch({ slug, seasonNumber, episodes, upcoming }: SeriesWatchProps) {
  const { ready, watch, isEpisodeWatched, toggleEpisode } = useWatch();

  if (upcoming) {
    return (
      <section className="detail-section watch-panel" aria-labelledby="watch-title">
        <div className="detail-section__head">
          <div>
            <span className="eyebrow">WATCH TRACKER</span>
            <h2 className="detail-section__title" id="watch-title">
              وضعیت تماشا
            </h2>
          </div>
        </div>
        <p className="watch-panel__hint">
          این فصل هنوز منتشر نشده است. بعد از انتشار، قسمت‌ها اینجا برای علامت‌گذاری نمایش داده
          می‌شوند.
        </p>
      </section>
    );
  }

  const total = episodes ?? 0;
  const watchedEpisodes = ready ? (watch.episodes[slug] ?? []) : [];

  return (
    <section className="detail-section watch-panel" aria-labelledby="watch-title">
      <div className="detail-section__head">
        <div>
          <span className="eyebrow">WATCH TRACKER</span>
          <h2 className="detail-section__title" id="watch-title">
            وضعیت تماشای فصل {formatFaNumber(seasonNumber)}
          </h2>
          <p className="watch-panel__lead">
            فصل یا قسمت‌هایی که دیده‌اید را علامت بزنید. با ورود به حساب پاد، این فهرست روی حساب
            شما ذخیره می‌شود.
          </p>
        </div>
        <WatchToggle slug={slug} kind="series" />
      </div>

      {total > 0 ? (
        <div className="watch-panel__body">
          <p className="watch-panel__count" aria-live="polite">
            <strong>{formatFaNumber(watchedEpisodes.length)}</strong> از {formatFaNumber(total)}{" "}
            قسمت دیده شده
          </p>
          <div className="watch-episodes" role="group" aria-label="قسمت‌های دیده‌شده">
            {Array.from({ length: total }, (_, index) => index + 1).map((episode) => {
              const watched = ready && isEpisodeWatched(slug, episode);

              return (
                <button
                  key={episode}
                  type="button"
                  className={`watch-episode${watched ? " is-watched" : ""}`}
                  aria-pressed={watched}
                  disabled={!ready}
                  onClick={() => toggleEpisode(slug, episode)}
                  title={`قسمت ${formatFaNumber(episode)}`}
                >
                  {formatFaNumber(episode)}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="watch-panel__hint">تعداد قسمت‌های این فصل هنوز اعلام نشده است.</p>
      )}
    </section>
  );
}
