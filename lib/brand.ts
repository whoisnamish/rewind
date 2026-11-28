/**
 * The Rewind mark: six notched arrows around a hexagon, all running
 * counter-clockwise, like a tape winding back. Flat, sharp-cornered shapes on a
 * 48x48 grid. Kept here so the header, favicon, share images and the
 * downloadable SVGs all draw exactly the same thing.
 */
export const BRAND = {
  navy: '#0a2a66',
  yellow: '#ffd23f',
} as const;

/** Where the glyph sits inside the rounded tile. */
export const MARK_TRANSFORM = 'translate(6 6) scale(0.75)';

/** Glyph shapes on a 48x48 grid, one arrow per side of the hexagon. */
export const MARK_PATHS = [
  'M29.17 43.02 38.38 37.7 39.86 31.88 34.08 30.25 24.87 35.57 30.65 37.19z',
  'M10.11 37.98 19.32 43.3 25.11 41.68 23.62 35.85 14.41 30.53 15.9 36.36z',
  'M4.95 18.97 4.95 29.6 9.25 33.8 13.55 29.6 13.55 18.97 9.25 23.17z',
  'M18.83 4.98 9.62 10.3 8.14 16.12 13.92 17.75 23.13 12.43 17.35 10.81z',
  'M37.89 10.02 28.68 4.7 22.89 6.32 24.38 12.15 33.59 17.47 32.1 11.64z',
  'M43.05 29.03 43.05 18.4 38.75 14.2 34.45 18.4 34.45 29.03 38.75 24.83z',
] as const;
