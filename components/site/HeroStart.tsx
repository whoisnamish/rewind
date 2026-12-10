'use client';

import { useRouter } from 'next/navigation';
import { GlassActionButton } from '@/components/liquid-glass/glass-action-button';

/** The hero's main button: a liquid-glass action that opens the featured case. */
export function HeroStart({ href }: { href: string }) {
  const router = useRouter();
  return (
    <span id="home-start" className="inline-flex">
      <GlassActionButton
        size="lg"
        material="tinted"
        className="bg-[#ffd23f] font-semibold text-[#0a2a66]"
        pendingLabel="Opening"
        successLabel="Let’s go"
        onAction={() => {
          router.prefetch(href);
          return new Promise((r) => setTimeout(r, 700)).then(() => router.push(href));
        }}
        sweep={{ from: 'center', colors: ['#0a2a66', '#0a5bd3', '#ffd23f', '#fff4c2'] }}
      >
        Start a case
      </GlassActionButton>
    </span>
  );
}
