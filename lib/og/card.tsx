/**
 * Shared look for Open Graph images (1200x630). Rendered by next/og, which supports
 * a subset of CSS via inline styles only, so no Tailwind here.
 */
import { BRAND, MARK_PATHS, MARK_TRANSFORM } from '@/lib/brand';

export const OG_SIZE = { width: 1200, height: 630 };

const C = { bg: '#000000', surface: '#1c1c1e', label: '#f5f5f7', label2: '#a1a1a8', accent: '#5aa2ff' };

export function OgFrame({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: C.bg, color: C.label, padding: 72, fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <svg width="56" height="56" viewBox="0 0 48 48">
          <rect width="48" height="48" rx="11" fill={BRAND.yellow} />
          <g transform={MARK_TRANSFORM} fill={BRAND.navy}>
            {MARK_PATHS.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        </svg>
        <div style={{ fontSize: 38, fontWeight: 700, letterSpacing: -1.5 }}>Rewind</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 26, color: C.accent, textTransform: 'uppercase', letterSpacing: 2, fontWeight: 700 }}>{eyebrow}</div>
        <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, marginTop: 12, maxWidth: 1000 }}>{title}</div>
      </div>
      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-end' }}>{children}</div>
    </div>
  );
}

export function OgStat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', background: C.surface, borderRadius: 24, padding: '20px 28px', minWidth: 300 }}>
      <div style={{ fontSize: 24, color: C.label2 }}>{label}</div>
      <div style={{ fontSize: 64, fontWeight: 700 }}>{value}</div>
    </div>
  );
}

export function OgNote({ children }: { children: string }) {
  return <div style={{ fontSize: 30, color: C.label2 }}>{children}</div>;
}
