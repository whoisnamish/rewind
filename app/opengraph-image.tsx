import { ImageResponse } from 'next/og';
import { OG_SIZE, OgFrame, OgNote } from '@/lib/og/card';

export const alt = 'Rewind: make the call they made, then rewind the tape.';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <OgFrame eyebrow="Strategy cases from real history" title="Make the call they made. Then rewind the tape.">
        <OgNote>Real decisions · only what was known then · scored on reasoning, not luck</OgNote>
      </OgFrame>
    ),
    size,
  );
}
