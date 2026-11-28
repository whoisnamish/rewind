import { BRAND, MARK_PATHS, MARK_TRANSFORM } from '@/lib/brand';

/**
 * The Rewind mark in a navy tile with a yellow glyph. Same colours in both themes,
 * so it reads on light and dark pages alike (yellow on navy is 9.5:1).
 */
export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false" className="shrink-0">
      <rect width="48" height="48" rx="11" fill={BRAND.yellow} />
      <g transform={MARK_TRANSFORM} fill={BRAND.navy}>
        {MARK_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

/** Mark plus wordmark, as used in the header. */
export function Lockup() {
  return (
    <span className="flex items-center gap-2.5">
      <Logo />
      <span className="text-[1.375rem] leading-none font-bold tracking-[-0.045em]">Rewind</span>
    </span>
  );
}
