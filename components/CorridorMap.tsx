"use client";

import { useEffect, useRef, useState } from "react";
import { LAND_PATH, LAND_WIDTH, LAND_HEIGHT } from "@/lib/land";

// The land path was generated with an equirectangular projection fitted to the sphere,
// so a lon/lat pair maps linearly onto it.
function project(lon: number, lat: number) {
  return [((lon + 180) / 360) * LAND_WIDTH, ((90 - lat) / 180) * LAND_HEIGHT] as const;
}

const BAKU = { lon: 49.87, lat: 40.41, label: "Baku", role: "Head office" };
const MANAMA = { lon: 50.59, lat: 26.23, label: "Manama", role: "Group" };

// Origin side: the refinery belt Envera buys from.
const ORIGINS = [
  { lon: 51.2, lat: 47.1 }, // north Caspian
  { lon: 62.3, lat: 39.0 }, // Turkmenistan
  { lon: 69.3, lat: 41.3 }, // Uzbekistan
  { lon: 76.9, lat: 43.3 }, // south-east Kazakhstan
];

// Outbound reach. Envera states worldwide markets, so the arcs land on regions, unlabelled.
const OUTBOUND = [
  { lon: 4.9, lat: 52.4 },
  { lon: -5.0, lat: 36.1 },
  { lon: 31.2, lat: 30.0 },
  { lon: 55.3, lat: 25.3 },
  { lon: 72.8, lat: 19.1 },
  { lon: 103.8, lat: 1.35 },
  { lon: 121.5, lat: 31.2 },
  { lon: 39.3, lat: -6.8 },
  { lon: -74.0, lat: 40.7 },
  { lon: -46.6, lat: -23.6 },
];

/** A shallow arc from a to b, bowed toward the top of the frame. */
function arc(a: readonly [number, number], b: readonly [number, number], bow = 0.22) {
  const [x1, y1] = a;
  const [x2, y2] = b;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dist = Math.hypot(x2 - x1, y2 - y1);
  return { d: `M${x1} ${y1} Q${mx} ${my - dist * bow} ${x2} ${y2}`, len: dist * 1.18 };
}

export function CorridorMap() {
  const ref = useRef<SVGSVGElement | null>(null);
  const [live, setLive] = useState(false);
  // The whole world is illegible at phone width, so narrow the frame to the corridor
  // and scale the labels, which are in user units, to keep them the same size on screen.
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => setCompact(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLive(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const baku = project(BAKU.lon, BAKU.lat);
  const manama = project(MANAMA.lon, MANAMA.lat);

  // Phone frame: roughly 25W to 145E, 62N to 12S.
  const view = compact ? "689 124 756 334" : `70 86 ${LAND_WIDTH - 150} ${LAND_HEIGHT - 300}`;
  const k = compact ? 1.62 : 1; // label and marker scale

  return (
    <svg
      ref={ref}
      viewBox={view}
      className={`h-auto w-full ${live ? "map-live" : ""}`}
      role="img"
      aria-label="Envera moves product out of Central Asian refineries through Baku into markets worldwide."
    >
      <path d={LAND_PATH} fill="rgba(233,240,250,0.085)" stroke="rgba(233,240,250,0.2)" strokeWidth={0.6 * k} />

      {/* Inbound: refinery belt into Baku. */}
      {ORIGINS.map((o, i) => {
        const a = arc(project(o.lon, o.lat), baku, 0.3);
        return (
          <path
            key={`in${i}`}
            className="arc"
            d={a.d}
            fill="none"
            stroke="rgba(233,240,250,0.72)"
            strokeWidth={1.5 * k}
            style={{ ["--len" as string]: a.len, ["--delay" as string]: `${i * 110}ms` }}
          />
        );
      })}

      {/* Outbound: Baku to market. */}
      {OUTBOUND.map((o, i) => {
        const a = arc(baku, project(o.lon, o.lat), 0.2);
        return (
          <path
            key={`out${i}`}
            className="arc"
            d={a.d}
            fill="none"
            stroke="rgba(150,174,206,0.6)"
            strokeWidth={1 * k}
            style={{ ["--len" as string]: a.len, ["--delay" as string]: `${500 + i * 95}ms` }}
          />
        );
      })}

      {ORIGINS.map((o, i) => {
        const [x, y] = project(o.lon, o.lat);
        return <circle key={`od${i}`} cx={x} cy={y} r={3 * k} fill="rgba(233,240,250,0.75)" />;
      })}
      {OUTBOUND.map((o, i) => {
        const [x, y] = project(o.lon, o.lat);
        return <circle key={`md${i}`} cx={x} cy={y} r={2.4 * k} fill="rgba(150,174,206,0.85)" />;
      })}

      {/* Manama, the group's seat. */}
      <circle cx={manama[0]} cy={manama[1]} r={4 * k} fill="none" stroke="#e9f0fa" strokeWidth={1.4 * k} />
      <text x={manama[0] + 11 * k} y={manama[1] + 15 * k} fill="rgba(233,240,250,0.72)" fontSize={13 * k} letterSpacing={2.2 * k} fontFamily="var(--font-mono)">
        MANAMA
      </text>

      {/* Baku, the trading seat. */}
      <circle className="pulse" cx={baku[0]} cy={baku[1]} r={8 * k} fill="rgba(233,240,250,0.3)" />
      <circle cx={baku[0]} cy={baku[1]} r={6.5 * k} fill="#e9f0fa" />
      <circle cx={baku[0]} cy={baku[1]} r={13 * k} fill="none" stroke="rgba(233,240,250,0.5)" strokeWidth={1 * k} />
      <text x={baku[0] + 20 * k} y={baku[1] - 12 * k} fill="#e9f0fa" fontSize={16 * k} letterSpacing={2.6 * k} fontFamily="var(--font-mono)">
        BAKU
      </text>
    </svg>
  );
}
