/**
 * The site-wide background: a few soft pools of colour that drift very slowly.
 * Only transform animates, everything sits behind the content, and it goes still
 * under prefers-reduced-motion (see globals.css).
 */
export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="backdrop-glow backdrop-glow-1" />
      <div className="backdrop-glow backdrop-glow-2" />
      <div className="backdrop-glow backdrop-glow-3" />
    </div>
  );
}
