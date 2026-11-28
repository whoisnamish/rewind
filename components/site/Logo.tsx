/** Two backward chevrons on a timeline tick: "rewind" without a VCR gimmick. */
export function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect width="24" height="24" rx="6.5" fill="var(--accent)" />
      <path d="M11.5 7.5 7 12l4.5 4.5M17 7.5 12.5 12l4.5 4.5" fill="none" stroke="var(--on-accent)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
