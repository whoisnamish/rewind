'use client';
import { GlassCard } from '@/components/liquid-glass/glass-card';

import { useEffect, useState } from 'react';
import type { z } from 'zod';
import type { Video } from '@/lib/schema/case';
import { formatDate } from '@/lib/player/visibility';

/**
 * Click-to-play YouTube card. Nothing loads from YouTube's player until you press play,
 * and then it uses the privacy-enhanced youtube-nocookie.com domain.
 */
export function VideoCard({ v, requireSeconds, onWatched }: { v: z.infer<typeof Video>; requireSeconds?: number; onWatched?: () => void }) {
  const [playing, setPlaying] = useState(false);
  const [left, setLeft] = useState(requireSeconds ?? 0);

  // When watching is required, count down once play is pressed, then report back.
  useEffect(() => {
    if (!playing || !requireSeconds) return;
    const id = window.setInterval(() => {
      setLeft((n) => {
        if (n <= 1) {
          window.clearInterval(id);
          onWatched?.();
          return 0;
        }
        return n - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing, requireSeconds, onWatched]);
  return (
    <figure><GlassCard className="overflow-hidden h-full rounded-[22px]">
      <div className="relative aspect-video bg-surface-2">
        {playing ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?autoplay=1&rel=0`}
            title={v.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="pressable group absolute inset-0 grid place-items-center" aria-label={`Play: ${v.title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a plain thumbnail, no image optimiser needed */}
            <img src={`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-80 transition-opacity group-hover:opacity-100" />
            <span className="relative grid h-14 w-14 place-items-center rounded-full btn-primary shadow-lg">
              <svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M5 3.5v9l7.5-4.5z" /></svg>
            </span>
          </button>
        )}
      </div>
      {requireSeconds ? (
        <p className="t-footnote tabular border-b border-separator bg-accent-soft px-4 py-2 font-semibold text-accent" aria-live="polite">
          {!playing ? 'Press play to begin the case.' : left > 0 ? `Keep watching: the case opens in ${left}s` : 'Ready. Scroll down to start.'}
        </p>
      ) : null}
      <figcaption className="p-4">
        <p className="t-headline">{v.title}</p>
        <p className="t-footnote mt-1 text-label-2">
          {v.channel} · <time dateTime={v.date}>{formatDate(v.date)}</time>
        </p>
        <p className="t-subhead mt-2 text-label-2">{v.why}</p>
      </figcaption>
    </GlassCard></figure>
  );
}
