import { ImageResponse } from 'next/og';
import { OG_SIZE, OgFrame, OgNote } from '@/lib/og/card';

export const alt = 'Rewind: step into a real company’s shoes and see if you’d have got it right.';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <OgFrame eyebrow="Strategy cases from real history" title="Be the boss of a real company. See if you’d have got it right.">
        <OgNote>Real decisions · only what was known then · scored on reasoning, not luck</OgNote>
      </OgFrame>
    ),
    size,
  );
}
