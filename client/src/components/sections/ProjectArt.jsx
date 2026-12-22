const TONES = [
  ['#E8ECFC', '#2747D6'], ['#E3F4EC', '#0F8A5F'], ['#EFECE5', '#374151'], ['#E8ECFC', '#0F8A5F'],
];

/** Deterministic contour-line placeholder used when a project has no image. */
export default function ProjectArt({ seed = '', label = '' }) {
  const h = Array.from(seed).reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const [bg, fg] = TONES[h % TONES.length];
  const cx = 120 + (h % 160); const cy = 70 + ((h >> 3) % 120);
  return (
    <div className="absolute inset-0" style={{ background: bg }}>
      <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className="h-full w-full" fill="none" stroke={fg} strokeOpacity="0.35" strokeWidth="0.8" aria-hidden="true">
        {Array.from({ length: 11 }, (_, i) => <ellipse key={i} cx={cx} cy={cy} rx={18 + i * 26} ry={12 + i * 17} transform={`rotate(${(h % 40) - 20} ${cx} ${cy})`} />)}
      </svg>
      {label && <span className="absolute bottom-3 start-4 font-display text-sm" style={{ color: fg }}>{label}</span>}
    </div>
  );
}
