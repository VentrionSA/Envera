// A wireframe globe with an orbit sweep, drawn to the construction of the company mark.
// Used small in the lock-up and very large and faint behind the hero.

type Props = {
  size?: number;
  className?: string;
  stroke?: string;
  strokeWidth?: number;
  orbit?: boolean;
  spin?: boolean;
};

const R = 50;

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

export function Globe({ size = 48, className, stroke = "currentColor", strokeWidth = 2.6, orbit = true, spin = false }: Props) {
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
          <ellipse cx="0" cy="0" rx={R * 1.32} ry={R * 0.3} strokeWidth={strokeWidth * 1.25} />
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
