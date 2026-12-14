'use client';
import { GlassCard } from '@/components/liquid-glass/glass-card';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { z } from 'zod';
import type { Video } from '@/lib/schema/case';
import { formatDate } from '@/lib/player/visibility';

/**
 * Click-to-play YouTube card. Nothing loads from YouTube's player until you press play,
 * and then it uses the privacy-enhanced youtube-nocookie.com domain.
 *
 * When watching is required, the countdown follows the real player: it asks YouTube for the
 * video's length and position, so a 22-second clip needs 22 seconds, pausing stops the clock,
 * and the end of the video always unlocks the case. If the player never answers (blocked
 * network), it falls back to a plain timer. A skip link is always there.
 */
export function VideoCard({ v, requireSeconds, onWatched }: { v: z.infer<typeof Video>; requireSeconds?: number; onWatched?: () => void }) {
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState<number | null>(null);
  const [position, setPosition] = useState(0);
  const [talking, setTalking] = useState(false);
  const [fallback, setFallback] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const done = useRef(false);

  const need = requireSeconds ? Math.max(1, Math.min(requireSeconds, duration ? Math.floor(duration) - 1 : requireSeconds)) : 0;
  const watchedFor = talking ? position : fallback;
  const left = Math.max(0, Math.ceil(need - watchedFor));

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    onWatched?.();
  }, [onWatched]);

  // Listen to the player once it is on the page.
  useEffect(() => {
    if (!playing || !requireSeconds) return;
    const onMessage = (e: MessageEvent) => {
      if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin) || e.source !== frame.current?.contentWindow) return;
      let d: { event?: string; info?: { duration?: number; currentTime?: number; playerState?: number } };
      try {
        d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      const info = d?.info;
      if (!info || typeof info !== 'object') return;
      setTalking(true);
      if (typeof info.duration === 'number' && info.duration > 0) setDuration(info.duration);
      if (typeof info.currentTime === 'number') setPosition((p) => Math.max(p, info.currentTime as number));
      if (info.playerState === 0) finish();
    };
    window.addEventListener('message', onMessage);
    // YouTube only starts reporting after it is told someone is listening.
    const hello = window.setInterval(() => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: v.youtubeId }), '*'), 500);
    return () => {
      window.removeEventListener('message', onMessage);
      window.clearInterval(hello);
    };
  }, [playing, requireSeconds, v.youtubeId, finish]);

  // Fallback clock, used only while the player is silent.
  useEffect(() => {
    if (!playing || !requireSeconds || talking) return;
    const id = window.setInterval(() => setFallback((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [playing, requireSeconds, talking]);

  useEffect(() => {
    if (playing && requireSeconds && left === 0 && (talking || fallback > 0)) finish();
  }, [playing, requireSeconds, left, talking, fallback, finish]);

  const origin = typeof window !== 'undefined' ? encodeURIComponent(window.location.origin) : '';
  return (
    <figure><GlassCard className="overflow-hidden h-full rounded-[22px]">
      <div className="relative aspect-video bg-surface-2">
        {playing ? (
          <iframe
            ref={frame}
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?autoplay=1&rel=0&playsinline=1${requireSeconds ? `&enablejsapi=1&origin=${origin}` : ''}`}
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
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-separator bg-accent-soft px-4 py-2">
          <p className="t-footnote tabular font-semibold text-accent" aria-live="polite">
            {!playing ? 'Press play to begin the case.' : left > 0 ? `Keep watching: the case opens in ${left}s` : 'Ready. Scroll down to start.'}
          </p>
          <button type="button" onClick={finish} className="t-footnote min-h-6 font-semibold text-label-2 underline underline-offset-2 hover:text-label">
            Skip video
          </button>
        </div>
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
