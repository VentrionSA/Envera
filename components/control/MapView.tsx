"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { PORTS, VESSELS } from "@/lib/control/data";
import { GAPS, LAST_HOUR, coord, hourLabel, port, position, reachOutline, strictest } from "@/lib/control/engine";
import { useDesk } from "./state";
import { STATUS_COLOR } from "./ui";

const W = 2000;
const project = ([lon, lat]: [number, number]): [number, number] => [((lon + 180) / 360) * W, W / 2 - (W / (2 * Math.PI)) * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))];
const unproject = (x: number, y: number): [number, number] => [(x / W) * 360 - 180, (Math.atan(Math.exp(((W / 2 - y) * 2 * Math.PI) / W)) * 360) / Math.PI - 90];
const TIER_FILL = ["#202a37", "#6d2a34", "#574c1d", "#33506f"];
type Cam = { k: number; x: number; y: number };
type Box = [[number, number], [number, number]];
const HOME: Box = [[-14, 6], [92, 50]];
const HOME_NARROW: Box = [[22, 8], [78, 48]];
const LAYERS = [["tiers", "Jurisdiction tiers"], ["tracks", "Ship tracks"], ["reach", "Dark-gap reach"], ["ports", "Ports"]] as const;

export function MapView() {
  const { select, pick, deals, result } = useDesk();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [cam, setCam] = useState<Cam>({ k: 1, x: 0, y: 0 });
  const [land, setLand] = useState<{ n: string; d: string }[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [layers, setLayers] = useState({ tiers: true, tracks: true, reach: true, ports: true });
  const [hour, setHour] = useState(192);
  const [legend, setLegend] = useState(() => window.innerWidth >= 1024);
  const [playing, setPlaying] = useState(false);
  const [cursor, setCursor] = useState<[number, number] | null>(null);
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/control-map.json").then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => live && setLand(d), () => live && setFailed(true));
    return () => { live = false; };
  }, []);

  const fit = ([[w, s], [e, n]]: Box, { w: vw, h: vh } = size) => {
    if (!vw) return;
    const [x0, y0] = project([w, n]);
    const [x1, y1] = project([e, s]);
    const k = Math.min(60, Math.min(vw / (x1 - x0), vh / (y1 - y0)));
    setCam({ k, x: vw / 2 - ((x0 + x1) / 2) * k, y: vh / 2 - ((y0 + y1) / 2) * k });
  };

  // Measured, then framed once; later resizes keep whatever the analyst was looking at.
  const framed = useRef(false);
  useEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => {
      const s = { w: el.clientWidth, h: el.clientHeight };
      setSize(s);
      if (!framed.current && s.w) {
        framed.current = true;
        fit(s.w < 640 ? HOME_NARROW : HOME, s);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setHour((h) => Math.min(LAST_HOUR, h + 1)), 60);
    return () => clearInterval(id);
  }, [playing]);
  useEffect(() => { if (hour >= LAST_HOUR) setPlaying(false); }, [hour]);

  const zoom = (f: number, cx = size.w / 2, cy = size.h / 2) =>
    setCam((c) => {
      const k = Math.max(size.w / W, Math.min(60, c.k * f));
      return { k, x: cx - ((cx - c.x) / c.k) * k, y: cy - ((cy - c.y) / c.k) * k };
    });

  // A wheel listener has to be non-passive to keep the page from scrolling with the map.
  useEffect(() => {
    const el = box.current!;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoom(Math.exp(-e.deltaY * 0.0016), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  });

  const touches = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(0);
  const down = (e: PointerEvent) => {
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.current.size === 1) moved.current = 0;
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (e.pointerType === "mouse") setCursor(unproject((e.clientX - r.left - cam.x) / cam.k, (e.clientY - r.top - cam.y) / cam.k));
    const was = touches.current.get(e.pointerId);
    if (!was) return;
    const now = { x: e.clientX, y: e.clientY };
    const other = [...touches.current].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const f = Math.hypot(now.x - other.x, now.y - other.y) / Math.max(1, Math.hypot(was.x - other.x, was.y - other.y));
      zoom(f, (now.x + other.x) / 2 - r.left, (now.y + other.y) / 2 - r.top);
    } else setCam((c) => ({ ...c, x: c.x + now.x - was.x, y: c.y + now.y - was.y }));
    moved.current += Math.hypot(now.x - was.x, now.y - was.y);
    if (moved.current > 5 && !e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
    touches.current.set(e.pointerId, now);
  };
  const up = (e: PointerEvent) => touches.current.delete(e.pointerId);
  const choose = (p: Parameters<typeof select>[0]) => { if (moved.current <= 5) select(p); };

  const at = (p: [number, number]): [number, number] => {
    const [x, y] = project(p);
    return [x * cam.k + cam.x, y * cam.k + cam.y];
  };
  const line = (ps: [number, number][]) => ps.map((p) => at(p).map((n) => n.toFixed(1)).join(",")).join(" ");

  const ships = VESSELS.filter((v) => deals.some((d) => d.vesselId === v.id));
  const portIds = new Set(deals.flatMap((d) => [d.load, d.discharge]));
  const focusGap = pick?.type === "vessel" ? GAPS.get(pick.id) : null;
  const near = new Set((focusGap ? [focusGap] : ships.map((v) => GAPS.get(v.id)).filter((g) => !!g)).flatMap((g) => g.ports.map((p) => p.port.id)));

  /** Tracks sampled hourly, broken where the ship went silent. */
  const tracks = useMemo(
    () =>
      VESSELS.map((v) => {
        const g = GAPS.get(v.id);
        const pts = Array.from({ length: LAST_HOUR + 1 }, (_, h) => position(v, h).at);
        return { v, g, pts, outline: g ? reachOutline(g) : null };
      }),
    [],
  );

  const show = (id: string) => {
    const g = GAPS.get(id);
    select({ type: "vessel", id });
    if (g) {
      const o = reachOutline(g);
      const lons = o.map((p) => p[0]);
      const lats = o.map((p) => p[1]);
      fit([[Math.min(...lons) - 1, Math.min(...lats) - 1], [Math.max(...lons) + 1, Math.max(...lats) + 1]]);
      setHour(Math.round((g.start + g.end) / 2));
      setPlaying(false);
    } else {
      const v = VESSELS.find((x) => x.id === id)!;
      const lons = v.path.map((p) => p[0]);
      const lats = v.path.map((p) => p[1]);
      fit([[Math.min(...lons) - 2, Math.min(...lats) - 2], [Math.max(...lons) + 2, Math.max(...lats) + 2]]);
    }
  };

  // Labels are placed in order of importance; one that would land on another tries the other sides, then gives way.
  const taken: [number, number, number, number][] = [];
  const labels: { key: string; x: number; y: number; text: string; bright: boolean }[] = [];
  const label = (key: string, [x, y]: [number, number], text: string, bright = false) => {
    if (x < 0 || y < 0 || x > size.w || y > size.h) return;
    const w = text.length * 6.6;
    for (const [lx, ly] of [[x + 10, y + 4], [x + 8, y - 9], [x + 8, y + 17], [x - w - 9, y + 4], [x - w / 2, y - 12], [x - w / 2, y + 20]]) {
      const b: [number, number, number, number] = [lx - 2, ly - 11, lx + w + 2, ly + 4];
      if (b[2] > size.w - 2 || taken.some((t) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1])) continue;
      taken.push(b);
      labels.push({ key, x: lx, y: ly, text, bright });
      return;
    }
  };
  const shipAt = (id: string) => {
    const now = position(VESSELS.find((v) => v.id === id)!, hour);
    return { dark: now.dark, xy: at(now.dark ? GAPS.get(id)!.a : now.at) };
  };
  const portShown = PORTS.filter((p) => portIds.has(p.id) || (layers.reach && near.has(p.id)) || cam.k >= 9);
  if (layers.tracks) for (const v of ships) { const [x, y] = shipAt(v.id).xy; taken.push([x - 6, y - 6, x + 6, y + 6]); }
  if (layers.ports) for (const p of portShown) { const [x, y] = at(p.at); taken.push([x - 4, y - 4, x + 4, y + 4]); }
  if (layers.tracks) for (const v of [...ships].sort((a, b) => +(b.id === pick?.id) - +(a.id === pick?.id))) label(v.id, shipAt(v.id).xy, v.name + (shipAt(v.id).dark ? ", last report" : ""), true);
  const rank = (id: string, country: string) => (strictest(country) === 1 ? 0 : portIds.has(id) ? 1 : 2);
  if (layers.ports) for (const p of [...portShown].sort((a, b) => rank(a.id, a.country) - rank(b.id, b.country))) label(p.id, at(p.at), p.name);

  const countryOn = pick?.type === "country" ? pick.id : pick?.type === "port" ? port.get(pick.id)!.country : null;

  return (
    <div className="flex h-full flex-col">
      <div className="flex gap-1 overflow-x-auto border-b border-[var(--tc-line)] px-2 py-1.5">
        {ships.map((v) => {
          const g = GAPS.get(v.id);
          return (
            <button key={v.id} type="button" aria-pressed={pick?.type === "vessel" && pick.id === v.id} onClick={() => show(v.id)} className="tc-btn shrink-0">
              {v.name}{g ? <span className="text-[#cdb23a]">{g.hours} h dark</span> : null}
            </button>
          );
        })}
        {!ships.length ? <p className="px-2 py-1 text-[13px] text-[var(--tc-soft)]">No ships in this selection.</p> : null}
      </div>

      <div ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => { setCursor(null); setHover(null); }} className="relative h-[56svh] min-h-0 cursor-grab touch-none select-none overflow-hidden bg-[#0b1017] active:cursor-grabbing lg:h-auto lg:flex-1">
        <svg width={size.w} height={size.h} className="absolute inset-0" role="group" aria-label="Map of jurisdictions, ports and ship tracks">
          <g transform={`translate(${cam.x} ${cam.y}) scale(${cam.k / 10})`}>
            {land?.map((c) => {
              const t = layers.tiers ? strictest(c.n) : 0;
              const on = countryOn === c.n;
              return (
                <path key={c.n} d={c.d} fill={TIER_FILL[t]} stroke={on ? "#e9d45e" : "#0b1017"} strokeWidth={on ? 1.8 : 0.7} vectorEffect="non-scaling-stroke" className="tc-land" onPointerEnter={() => setHover(c.n)} onPointerLeave={() => setHover(null)} onClick={() => choose({ type: "country", id: c.n })} />
              );
            })}
          </g>

          {layers.reach && tracks.map(({ v, outline }) =>
            outline && ships.includes(v) && (!focusGap || pick?.id === v.id) ? (
              <polygon key={v.id} points={line(outline)} fill="#b89c22" fillOpacity={0.13} stroke="#cdb23a" strokeWidth={1.2} className="pointer-events-none" />
            ) : null,
          )}

          {layers.tracks && tracks.map(({ v, g, pts }) => {
            if (!ships.includes(v)) return null;
            const on = pick?.type === "vessel" && pick.id === v.id;
            const stroke = on ? "#e9d45e" : "#a9bdd6";
            const upto = (a: number, b: number) => pts.slice(a, Math.min(b, hour) + 1);
            return (
              <g key={v.id} fill="none" strokeWidth={on ? 2.2 : 1.5} className="pointer-events-none">
                <polyline points={line(v.path)} stroke={stroke} strokeOpacity={0.22} />
                {(g ? [upto(v.departs, g.start), upto(g.end, LAST_HOUR)] : [upto(v.departs, LAST_HOUR)]).map((s, i) => (s.length > 1 ? <polyline key={i} points={line(s)} stroke={stroke} /> : null))}
                {g && hour >= g.end ? <polyline points={line([g.a, g.b])} stroke="#cdb23a" strokeDasharray="3 5" /> : null}
              </g>
            );
          })}

          {layers.ports && portShown.map((p) => {
            const used = portIds.has(p.id);
            const reach = layers.reach && near.has(p.id);
            const [x, y] = at(p.at);
            const alarm = reach && strictest(p.country) === 1;
            const on = pick?.type === "port" && pick.id === p.id;
            return (
              <g key={p.id} transform={`translate(${x} ${y})`} className="cursor-pointer" onClick={() => choose({ type: "port", id: p.id })}>
                <circle r={13} fill="transparent" />
                <rect x={-3.5} y={-3.5} width={7} height={7} fill={alarm ? STATUS_COLOR.Locked : used ? "#e6ecf4" : "#7f91a8"} stroke={on ? "#e9d45e" : "#0b1017"} strokeWidth={on ? 2 : 1.5} />
              </g>
            );
          })}

          {layers.tracks && ships.map((v) => {
            const now = shipAt(v.id);
            const [x, y] = now.xy;
            const worst = result.open.some((f) => f.subject.id === v.id);
            return (
              <g key={v.id} transform={`translate(${x} ${y})`} className="cursor-pointer" onClick={() => choose({ type: "vessel", id: v.id })}>
                <circle r={15} fill="transparent" />
                <circle r={5.5} fill={now.dark ? "#0b1017" : worst ? "#cdb23a" : "#e6ecf4"} stroke={now.dark ? "#cdb23a" : "#0b1017"} strokeWidth={2} strokeDasharray={now.dark ? "2.5 2" : undefined} />
              </g>
            );
          })}
          {labels.map((l) => <text key={l.key} x={l.x} y={l.y} className="tc-map-label" data-ship={l.bright}>{l.text}</text>)}
        </svg>

        {!land ? <p className="absolute left-1/2 top-1/2 -translate-x-1/2 text-[13px] text-[var(--tc-soft)]">{failed ? "The map outline did not load. Reload the page to try again." : "Loading map…"}</p> : null}

        <div onPointerDown={(e) => e.stopPropagation()} className="tc-float absolute left-2 top-2 p-2">
          <button type="button" aria-expanded={legend} onClick={() => setLegend(!legend)} className="block w-full px-1 pb-0.5 text-left text-[12px] font-medium">Layers {legend ? "−" : "+"}</button>
          {legend && LAYERS.map(([k, label]) => (
            <label key={k} className="flex cursor-pointer items-center gap-2 px-1 py-[3px] text-[12px]">
              <input type="checkbox" checked={layers[k]} onChange={() => setLayers((l) => ({ ...l, [k]: !l[k] }))} className="accent-[#e9d45e]" />
              {label}
            </label>
          ))}
          {legend && layers.tiers ? (
            <div className="mt-1 border-t border-[var(--tc-line)] px-1 pt-1.5 text-[12px] text-[var(--tc-soft)]">
              {["blocked", "enhanced checks", "FATF listed"].map((l, i) => (
                <p key={l} className="flex items-center gap-2 py-px"><span className="h-[10px] w-[10px]" style={{ background: TIER_FILL[i + 1] }} />{`Tier ${i + 1}: ${l}`}</p>
              ))}
            </div>
          ) : null}
        </div>

        <div onPointerDown={(e) => e.stopPropagation()} className="tc-float absolute right-2 top-2 flex flex-col">
          <button type="button" aria-label="Zoom in" onClick={() => zoom(1.6)} className="tc-zoom">+</button>
          <button type="button" aria-label="Zoom out" onClick={() => zoom(1 / 1.6)} className="tc-zoom">−</button>
          <button type="button" aria-label="Show the whole trading area" onClick={() => fit(size.w < 640 ? HOME_NARROW : HOME)} className="tc-zoom text-[12px]">Fit</button>
        </div>

        {cursor || hover ? (
          <p className="tc-float pointer-events-none absolute bottom-2 right-2 px-2 py-1 text-[12px] tabular-nums max-lg:hidden">{hover ? `${hover}${strictest(hover) ? `, Tier ${strictest(hover)}` : ""}` : "Open water"}{cursor ? `  ${coord(cursor)}` : ""}</p>
        ) : null}
      </div>

      <div className="flex items-center gap-3 border-t border-[var(--tc-line)] px-3 py-2">
        <button type="button" onClick={() => { if (hour >= LAST_HOUR) setHour(0); setPlaying((p) => !p); }} className="tc-btn w-[64px] justify-center">{playing ? "Pause" : "Play"}</button>
        <div className="relative min-w-0 flex-1 pt-3">
          {ships.map((v) => {
            const g = GAPS.get(v.id);
            return g ? <button key={v.id} type="button" title={`${v.name}: dark for ${g.hours} hours`} aria-label={`Go to the AIS gap of ${v.name}`} onClick={() => show(v.id)} className="absolute top-0 h-[8px] bg-[#cdb23a] hover:bg-[#e9d45e]" style={{ left: `${(g.start / LAST_HOUR) * 100}%`, width: `${(g.hours / LAST_HOUR) * 100}%` }} /> : null;
          })}
          <input type="range" min={0} max={LAST_HOUR} value={hour} aria-label="Replay time" aria-valuetext={hourLabel(hour)} onChange={(e) => { setPlaying(false); setHour(+e.target.value); }} className="tc-range block w-full" />
        </div>
        <span className="w-[104px] text-right text-[12px] tabular-nums">{hourLabel(hour)}<span className="text-[var(--tc-dim)]"> UTC</span></span>
      </div>
    </div>
  );
}
