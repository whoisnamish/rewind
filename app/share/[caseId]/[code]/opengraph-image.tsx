import { ImageResponse } from 'next/og';
import { getCase } from '@/lib/content/cases';
import { decodeShare } from '@/lib/scoring/share';
import { OG_SIZE, OgFrame, OgNote, OgStat } from '@/lib/og/card';

export const alt = 'A Rewind case result: decision quality and outcome match.';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ caseId: string; code: string }> }) {
  const { caseId, code } = await params;
  const c = getCase(caseId);
  const r = decodeShare(code);
  if (!c || !r) {
    return new ImageResponse(<OgFrame eyebrow="Rewind" title="Replay real business decisions." />, size);
  }
  return new ImageResponse(
    (
      <OgFrame eyebrow={`${c.meta.company} · ${c.meta.era}`} title={c.meta.title}>
        <OgStat label="Decision quality" value={`${r.quality}/100`} />
        <OgStat label="Outcome match" value={`${r.outcome}/100`} />
        <OgNote>Can you beat it?</OgNote>
      </OgFrame>
    ),
    size,
  );
}
