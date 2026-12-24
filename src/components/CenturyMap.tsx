import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { MAP_NARROW, MAP_STRIP, MAP_WIDE, MAP_YEARS, mapDots, mapSizeFor, nearestDot, oddsY, unscoredY, yearX, type MapSize } from "../century";
import { data } from "../data";
import { useNarrow } from "../hooks";
import { DOMAIN_META, type Domain, type ForecastEvent } from "../schema";
import { useStore } from "../store";
import { comingDue, pct } from "../views";
import { when } from "./StoryJourney";

const oddsOf = (e: ForecastEvent): string => (e.resolution?.mode === "scenario" || e.probability == null ? "Unscored scenario" : `${pct(e.probability)} likely`);

/**
 * Every line on one chart: year across, odds up, one dot each. A dot is too small for a finger, so the whole chart is the
 * control: a tap, a hover or an arrow key picks the nearest line, the bar below names it, and that bar opens its drawer.
 * `shown` fades the lines a filter has left out.
 */
export default function CenturyMap({ events = data.events, shown, legend = false, strip = false }: { events?: readonly ForecastEvent[]; shown?: ReadonlySet<string>; legend?: boolean; strip?: boolean }) {
  const { select } = useStore();
  const narrow = useNarrow();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<MapSize | null>(null);
  const s = size ?? (narrow ? MAP_NARROW : strip ? MAP_STRIP : MAP_WIDE);
  const dots = useMemo(() => mapDots(events, s), [events, s]);
  const [picked, setPicked] = useState<string | null>(() => comingDue(events, 1)[0]?.id ?? null);
  const svg = useRef<SVGSVGElement>(null);
  const mouse = useRef(false);
  // Sized by its own column, not the window: on a tablet the cover gives it half the screen. A hidden view measures 0.
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => { if (entry.contentRect.width > 0) setSize(mapSizeFor(entry.contentRect.width, strip)); });
    ro.observe(el);
    return () => ro.disconnect();
  }, [strip]);
  const visible = dots.filter((d) => !shown || shown.has(d.event.id));
  const at = visible.find((d) => d.event.id === picked) ?? visible[0];
  if (!at) return null;
  const pick = (ev: { clientX: number; clientY: number }) => {
    const r = svg.current!.getBoundingClientRect();
    const i = nearestDot(dots, ((ev.clientX - r.left) / r.width) * s.w, ((ev.clientY - r.top) / r.height) * s.h, shown);
    if (i >= 0) setPicked(dots[i].event.id);
  };
  const key = (ev: KeyboardEvent) => {
    if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return; // the browser's own shortcuts, such as Alt+Left for Back
    const i = visible.indexOf(at);
    const to = ev.key === "ArrowRight" || ev.key === "ArrowUp" ? i + 1 : ev.key === "ArrowLeft" || ev.key === "ArrowDown" ? i - 1 : ev.key === "Home" ? 0 : ev.key === "End" ? visible.length - 1 : null;
    if (ev.key === "Enter") { ev.preventDefault(); select(at.event.id); }
    if (to === null) return;
    ev.preventDefault();
    setPicked(visible[Math.max(0, Math.min(visible.length - 1, to))].event.id);
  };
  const fork = yearX(data.meta.hinge.resolvesBy, s), base = oddsY(0, s);
  const color = (e: ForecastEvent) => DOMAIN_META[e.domain].color;
  return (
    <div className={"century-map" + (s === MAP_NARROW ? " narrow" : strip ? " strip" : "")} ref={box}>
      <svg ref={svg} viewBox={`0 0 ${s.w} ${s.h}`} tabIndex={0} role="slider" aria-label="Every line by year and odds. Arrow keys move through them in date order; Enter opens one."
        aria-valuemin={1} aria-valuemax={visible.length} aria-valuenow={visible.indexOf(at) + 1} aria-valuetext={`${at.event.title}, ${when(at.event)}, ${oddsOf(at.event)}`}
        onKeyDown={key} onPointerDown={(ev: PointerEvent) => { mouse.current = ev.pointerType === "mouse"; }} onPointerMove={(ev: PointerEvent) => { if (ev.pointerType === "mouse") pick(ev); }}
        onClick={(ev: MouseEvent) => { if (mouse.current) select(at.event.id); else pick(ev); }}>
        {[0, 0.25, 0.5, 0.75, 1].map((p) => <g key={p}><line className="cm-grid" x1={s.left} x2={s.w - s.right} y1={oddsY(p, s)} y2={oddsY(p, s)} /><text className="cm-text" x={s.left - 8} y={oddsY(p, s) + 4} textAnchor="end">{Math.round(p * 100)}%</text></g>)}
        {MAP_YEARS.map((y) => <g key={y}><line className="cm-grid" x1={yearX(y, s)} x2={yearX(y, s)} y1={base} y2={base + 5} /><text className="cm-text" x={yearX(y, s)} y={s.h - 8} textAnchor={y === 2200 ? "end" : "middle"}>{y}</text></g>)}
        <line className="cm-fork" x1={fork} x2={fork} y1={s.top - 6} y2={base} />
        <text className="cm-text cm-fork-label" x={fork} y={s.top - 11} textAnchor="middle">{data.meta.hinge.resolvesBy}: the fork</text>
        <text className="cm-text" x={s.left} y={unscoredY(s) + 4}>{s === MAP_NARROW ? "no odds" : "scenarios, no odds"}</text>
        <line className="cm-cross" x1={at.x} x2={at.x} y1={at.y} y2={at.scored ? base : at.y} />
        {dots.map((d) => (
          <circle key={d.event.id} data-dot={d.event.id} className={"cm-dot" + (d.scored ? "" : " unscored") + (shown && !shown.has(d.event.id) ? " out" : "")} cx={d.x} cy={d.y} r={d.scored ? s.r : s.r - 1.5} style={{ ["--d" as string]: color(d.event) }} />
        ))}
        <circle className="cm-ring" cx={at.x} cy={at.y} r={s.r + 4} />
      </svg>
      <button type="button" className="cm-readout" style={{ ["--d" as string]: color(at.event) }} onClick={() => select(at.event.id)}>
        <span className="cm-title">{at.event.title}</span>
        <span className="cm-meta"><i aria-hidden="true" />{DOMAIN_META[at.event.domain].name} · {when(at.event)} · <b>{oddsOf(at.event)}</b></span>
        <span className="cm-open" aria-hidden="true">Why ↗</span>
      </button>
      {legend && <ul className="cm-legend">{(Object.keys(DOMAIN_META) as Domain[]).map((d) => <li key={d}><i style={{ background: DOMAIN_META[d].color }} />{DOMAIN_META[d].name}</li>)}</ul>}
      <p className="cm-caption">Each dot is one prediction: further right is later, higher is likelier. Near years get more room, and crowded dots shift sideways a little. Tap or point at a dot for its exact year and odds.</p>
    </div>
  );
}
