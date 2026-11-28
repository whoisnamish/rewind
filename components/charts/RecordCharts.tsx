'use client';

import { useState } from 'react';

/**
 * Hand-built SVG charts for My Record. No chart library: three small charts don't
 * justify the bundle size. Rules followed (from the dataviz skill):
 * one y-axis, thin 2px lines, markers >= 8px, recessive grid, a legend plus direct
 * labels for two series, text in label colours (never the series colour), a hover
 * tooltip, and a table view so nothing depends on colour or the mouse.
 */

const W = 640;
const H = 240;
const PAD = { top: 16, right: 64, bottom: 32, left: 36 };
const innerW = W - PAD.left - PAD.right;
const innerH = H - PAD.top - PAD.bottom;
const yOf = (v: number) => PAD.top + innerH - (v / 100) * innerH;

export interface TrendPoint {
  label: string; // case title
  date: string; // formatted completion date
  quality: number;
  outcome: number;
}

export function TrendChart({ points }: { points: TrendPoint[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const n = points.length;
  const xOf = (i: number) => PAD.left + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const path = (key: 'quality' | 'outcome') => points.map((p, i) => `${i ? 'L' : 'M'}${xOf(i)},${yOf(p[key])}`).join(' ');
  const last = points[n - 1];
  // Keep the two end labels from colliding.
  let qY = yOf(last.quality);
  let oY = yOf(last.outcome);
  if (Math.abs(qY - oY) < 14) {
    const mid = (qY + oY) / 2;
    qY = last.quality >= last.outcome ? mid - 7 : mid + 7;
    oY = last.quality >= last.outcome ? mid + 7 : mid - 7;
  }
  const h = hover !== null ? points[hover] : null;

  return (
    <figure>
      <Legend items={[{ color: 'var(--series-1)', label: 'Decision quality' }, { color: 'var(--series-2)', label: 'Outcome match' }]} />
      <div className="relative mt-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Decision quality and outcome match across ${n} completed ${n === 1 ? 'case' : 'cases'}. Table below.`} onMouseLeave={() => setHover(null)}>
          <Grid />
          <path d={path('quality')} fill="none" stroke="var(--series-1)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          <path d={path('outcome')} fill="none" stroke="var(--series-2)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {hover !== null && <line x1={xOf(hover)} x2={xOf(hover)} y1={PAD.top} y2={PAD.top + innerH} stroke="var(--label-3)" strokeWidth="1" />}
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={xOf(i)} cy={yOf(p.quality)} r={hover === i ? 5.5 : 4} fill="var(--series-1)" stroke="var(--surface)" strokeWidth="2" />
              <circle cx={xOf(i)} cy={yOf(p.outcome)} r={hover === i ? 5.5 : 4} fill="var(--series-2)" stroke="var(--surface)" strokeWidth="2" />
              {/* Hit target: the whole column, far bigger than the marks. */}
              <rect x={xOf(i) - Math.max(12, innerW / Math.max(1, n - 1) / 2)} y={PAD.top} width={Math.max(24, innerW / Math.max(1, n - 1))} height={innerH} fill="transparent" onMouseEnter={() => setHover(i)} />
            </g>
          ))}
          <text x={xOf(n - 1) + 10} y={qY} dominantBaseline="middle" className="fill-label text-[12px] font-semibold tabular-nums">{last.quality}</text>
          <text x={xOf(n - 1) + 10} y={oY} dominantBaseline="middle" className="fill-label-2 text-[12px] font-semibold tabular-nums">{last.outcome}</text>
          <text x={xOf(0)} y={H - 8} textAnchor={n === 1 ? 'middle' : 'start'} className="fill-label-2 text-[11px]">{n === 1 ? 'Your first case' : 'First case'}</text>
          {n > 1 && <text x={xOf(n - 1)} y={H - 8} textAnchor="end" className="fill-label-2 text-[11px]">Latest</text>}
        </svg>
        {h && hover !== null && (
          <Tooltip xPct={(xOf(hover) / W) * 100}>
            <p className="font-semibold">{h.label}</p>
            <p className="text-label-2">{h.date}</p>
            <Row color="var(--series-1)" label="Quality" value={h.quality} />
            <Row color="var(--series-2)" label="Outcome" value={h.outcome} />
          </Tooltip>
        )}
      </div>
      <TableView caption="Scores by attempt" head={['#', 'Case', 'Completed', 'Quality', 'Outcome']} rows={points.map((p, i) => [String(i + 1), p.label, p.date, String(p.quality), String(p.outcome)])} />
    </figure>
  );
}

export interface CalibrationBucket {
  confidence: number; // bucket centre, 0-100
  result: number; // mean hindsight result, 0-100
  n: number;
}

/** Stated confidence (x) vs how the calls actually scored (y). On the diagonal = well calibrated. */
export function CalibrationChart({ buckets }: { buckets: CalibrationBucket[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const xOf = (v: number) => PAD.left + ((v - 50) / 50) * innerW;
  const h = hover !== null ? buckets[hover] : null;
  return (
    <figure>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Calibration: your stated confidence against how your calls scored. Table below." onMouseLeave={() => setHover(null)}>
          <Grid />
          {/* Perfect calibration: result equals confidence. */}
          <line x1={xOf(50)} y1={yOf(50)} x2={xOf(100)} y2={yOf(100)} stroke="var(--label-3)" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x={xOf(100) + 6} y={yOf(100)} dominantBaseline="middle" className="fill-label-2 text-[11px]">Perfect</text>
          {buckets.map((b, i) => (
            <g key={b.confidence} onMouseEnter={() => setHover(i)}>
              <line x1={xOf(b.confidence)} x2={xOf(b.confidence)} y1={yOf(b.confidence)} y2={yOf(b.result)} stroke="var(--series-1)" strokeWidth="2" opacity="0.35" />
              <circle cx={xOf(b.confidence)} cy={yOf(b.result)} r={hover === i ? 7 : 5.5} fill="var(--series-1)" stroke="var(--surface)" strokeWidth="2" />
              <circle cx={xOf(b.confidence)} cy={yOf(b.result)} r="16" fill="transparent" />
            </g>
          ))}
          {[50, 60, 70, 80, 90, 100].map((t) => (
            <text key={t} x={xOf(t)} y={H - 8} textAnchor="middle" className="fill-label-2 text-[11px] tabular-nums">{t}%</text>
          ))}
        </svg>
        {h && hover !== null && (
          <Tooltip xPct={(xOf(h.confidence) / W) * 100}>
            <p className="font-semibold">Around {h.confidence}% sure</p>
            <p className="text-label-2">{h.n} {h.n === 1 ? 'call' : 'calls'} · scored {h.result} on average</p>
          </Tooltip>
        )}
      </div>
      <p className="t-caption mt-1 text-label-2">Stated confidence across the bottom, how those calls scored in hindsight up the side. Dots below the dashed line mean overconfidence.</p>
      <TableView caption="Calibration by confidence level" head={['Confidence', 'Calls', 'Average result']} rows={buckets.map((b) => [`${b.confidence}%`, String(b.n), String(b.result)])} />
    </figure>
  );
}

export interface SpoilerGroup {
  label: string;
  quality: number | null;
  n: number;
}

/** Average decision quality by spoiler answer. A single series, so no legend: the title names it. */
export function SpoilerChart({ groups }: { groups: SpoilerGroup[] }) {
  return (
    <figure>
      <ul className="space-y-3">
        {groups.map((g) => (
          <li key={g.label} className="grid grid-cols-[7rem_1fr_3.5rem] items-center gap-3">
            <span className="t-subhead">{g.label}</span>
            <span className="h-3 rounded-full bg-surface-2" aria-hidden="true">
              {g.quality !== null && <span className="block h-3 rounded-full bg-[var(--series-1)]" style={{ width: `${Math.max(2, g.quality)}%` }} />}
            </span>
            <span className="t-subhead tabular text-right font-semibold">
              {g.quality === null ? <span className="font-normal text-label-2">none</span> : g.quality}
            </span>
          </li>
        ))}
      </ul>
      <figcaption className="t-caption mt-3 text-label-2">
        {groups.map((g) => `${g.label}: ${g.n} ${g.n === 1 ? 'case' : 'cases'}`).join(' · ')}
      </figcaption>
    </figure>
  );
}

/* ---------- shared pieces ---------- */

function Grid() {
  return (
    <g>
      {[0, 25, 50, 75, 100].map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={PAD.left + innerW} y1={yOf(t)} y2={yOf(t)} stroke="var(--separator)" strokeWidth="1" />
          <text x={PAD.left - 8} y={yOf(t)} textAnchor="end" dominantBaseline="middle" className="fill-label-2 text-[11px] tabular-nums">{t}</text>
        </g>
      ))}
    </g>
  );
}

function Legend({ items }: { items: { color: string; label: string }[] }) {
  return (
    <ul className="t-footnote flex flex-wrap gap-x-5 gap-y-1 text-label-2">
      {items.map((it) => (
        <li key={it.label} className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: it.color }} aria-hidden="true" />
          {it.label}
        </li>
      ))}
    </ul>
  );
}

function Tooltip({ xPct, children }: { xPct: number; children: React.ReactNode }) {
  const left = Math.min(80, Math.max(20, xPct));
  return (
    <div className="t-caption pointer-events-none absolute top-0 z-10 w-44 -translate-x-1/2 rounded-xl border border-separator bg-surface p-3 shadow-lg" style={{ left: `${left}%` }} role="status">
      {children}
    </div>
  );
}

function Row({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <p className="mt-1 flex items-center gap-2">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} aria-hidden="true" />
      <span className="text-label-2">{label}</span>
      <span className="tabular ml-auto font-semibold">{value}</span>
    </p>
  );
}

function TableView({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <details className="mt-3">
      <summary className="t-footnote cursor-pointer text-accent">Show as a table</summary>
      <div className="mt-2 overflow-x-auto">
        <table className="t-footnote w-full text-left">
          <caption className="sr-only">{caption}</caption>
          <thead className="text-label-2">
            <tr>{head.map((h) => <th key={h} scope="col" className="border-b border-separator py-1.5 pr-4 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>{r.map((c, j) => <td key={j} className="tabular border-b border-separator py-1.5 pr-4">{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
