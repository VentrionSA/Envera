// A wireframe globe with an orbit sweep, drawn to the construction of the company mark.
// Used small in the lock-up and very large behind the hero, where it spins and carries a
// travelling satellite point on its orbit ring — a small sign of a live, working desk.

type Props = {
  size?: number;
  className?: string;
  stroke?: string;
  strokeWidth?: number;
  orbit?: boolean;
  spin?: boolean;
  satellite?: boolean;
  glow?: boolean;
};

const R = 50;
const ORBIT_RX = R * 1.32;
const ORBIT_RY = R * 0.3;
// A full ellipse traced as two arcs, for the satellite's motion path.
const ORBIT_PATH = `M ${ORBIT_RX} 0 A ${ORBIT_RX} ${ORBIT_RY} 0 1 1 ${-ORBIT_RX} 0 A ${ORBIT_RX} ${ORBIT_RY} 0 1 1 ${ORBIT_RX} 0`;

function parallels() {
  // Horizontal rings, foreshortened, at even latitude steps.
  const out: { cy: number; rx: number; ry: number }[] = [];
  for (const lat of [-60, -30, 0, 30, 60]) {
    const rad = (lat * Math.PI) / 180;
    const cy = -R * Math.sin(rad);
    const rx = R * Math.cos(rad);
    out.push({ cy, rx, ry: rx * 0.26 });
  }
  return out;
}

function meridians() {
  // Vertical rings seen edge-on at the poles, widening toward the front.
  const out: number[] = [];
  for (const k of [0, 0.42, 0.78, 1]) out.push(R * k);
  return out;
}

export function Globe({
  size = 48,
  className,
  stroke = "currentColor",
  strokeWidth = 2.6,
  orbit = true,
  spin = false,
  satellite = false,
  glow = false,
}: Props) {
  const gradId = "envera-globe-glow";
  return (
    <svg
      viewBox="-72 -72 144 144"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      vectorEffect="non-scaling-stroke"
    >
      {glow ? (
        <defs>
          <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={stroke} stopOpacity="0.5" />
            <stop offset="100%" stopColor={stroke} stopOpacity="0" />
          </radialGradient>
        </defs>
      ) : null}
      {glow ? <circle cx="0" cy="0" r={R * 1.6} fill={`url(#${gradId})`} stroke="none" /> : null}

      <g className={spin ? "globe-field" : undefined}>
        <circle cx="0" cy="0" r={R} />
        {parallels().map((p, i) => (
          <ellipse key={`p${i}`} cx="0" cy={p.cy} rx={p.rx} ry={p.ry} />
        ))}
        {meridians().map((rx, i) => (
          <ellipse key={`m${i}`} cx="0" cy="0" rx={rx} ry={R} />
        ))}
      </g>

      {orbit ? (
        <g transform="rotate(-24)">
          <ellipse cx="0" cy="0" rx={ORBIT_RX} ry={ORBIT_RY} strokeWidth={strokeWidth * 1.25} />
          {satellite ? (
            <>
              <circle r={4.2} fill={stroke} stroke="none" className="globe-satellite" style={{ offsetPath: `path("${ORBIT_PATH}")` }} />
              <circle r={8.5} fill={stroke} fillOpacity={0.3} stroke="none" className="globe-satellite globe-satellite-halo" style={{ offsetPath: `path("${ORBIT_PATH}")` }} />
            </>
          ) : null}
        </g>
      ) : null}
    </svg>
  );
}

export function Lockup({ className, tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const ink = tone === "light" ? "text-ice" : "text-navy";
  return (
    <span className={`flex items-center gap-3 ${ink} ${className ?? ""}`}>
      <Globe size={34} strokeWidth={3} className="shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="text-[0.95rem] font-semibold tracking-[0.3em] sm:text-[1.05rem]">ENVERA</span>
        <span className="label mt-[3px] text-[0.5rem] opacity-70 sm:text-[0.56rem]" style={{ letterSpacing: "0.44em" }}>
          HOLDING
        </span>
      </span>
    </span>
  );
}
