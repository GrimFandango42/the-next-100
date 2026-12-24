/** Where each line sits on the century map: year across, odds up. Pure, so the layout is tested without a browser. */
import type { ForecastEvent } from "./schema";

export interface MapSize { w: number; h: number; left: number; right: number; top: number; bottom: number; r: number }
export const MAP_WIDE: MapSize = { w: 640, h: 500, left: 44, right: 16, top: 30, bottom: 60, r: 6.5 };
/** Above the Odds table on a wide screen, where the table is the point. */
export const MAP_STRIP: MapSize = { w: 1200, h: 270, left: 48, right: 12, top: 28, bottom: 56, r: 6 };
/** The same strip on a tablet, so its labels are not shrunk with it. */
export const MAP_STRIP_MID: MapSize = { w: 760, h: 270, left: 44, right: 12, top: 28, bottom: 56, r: 5.5 };
export const MAP_NARROW: MapSize = { w: 350, h: 280, left: 36, right: 10, top: 24, bottom: 48, r: 5 };

/** The drawing whose labels stay near their set size in a column this wide. */
export const mapSizeFor = (width: number, strip: boolean): MapSize => (width < (strip ? 620 : 520) ? MAP_NARROW : !strip ? MAP_WIDE : width < 1000 ? MAP_STRIP_MID : MAP_STRIP);
export const MAP_YEARS = [2027, 2030, 2040, 2060, 2100, 2200];

/** Years are spaced by how far off they are, so the crowded near years get the room and 2200 still fits. */
export function yearX(year: number, s: MapSize): number {
  const at = (y: number) => Math.log(y - 2024);
  return s.left + ((at(year) - at(2026)) / (at(2200) - at(2026))) * (s.w - s.left - s.right);
}
export const oddsY = (p: number, s: MapSize): number => s.top + (1 - p) * (s.h - s.top - s.bottom);
/** Scenario lines carry no odds, so they sit in their own row under the plot. */
export const unscoredY = (s: MapSize): number => s.h - s.bottom + 20;

export interface MapDot { event: ForecastEvent; x: number; y: number; scored: boolean }

/** One dot per line, in date order. Dots that would cover each other move sideways only, so the odds stay exact. */
export function mapDots(events: readonly ForecastEvent[], s: MapSize): MapDot[] {
  const gap = s.r * 2 + 1;
  const placed: MapDot[] = [];
  for (const event of [...events].sort((a, b) => a.year - b.year || (b.probability ?? 0) - (a.probability ?? 0) || a.id.localeCompare(b.id))) {
    const scored = event.probability != null && event.resolution?.mode !== "scenario";
    const y = scored ? oddsY(event.probability as number, s) : unscoredY(s);
    const x0 = yearX(event.year, s);
    const free = (x: number) => x >= s.left && x <= s.w - s.right + 1 && placed.every((d) => Math.hypot(d.x - x, d.y - y) >= gap);
    let x = x0;
    for (let i = 1; i <= 80 && !free(x); i++) x = x0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2;
    placed.push({ event, x, y, scored });
  }
  return placed;
}

/** The index of the dot nearest a point, among the ones still showing; -1 if none is. */
export function nearestDot(dots: readonly MapDot[], x: number, y: number, shown?: ReadonlySet<string>): number {
  let best = -1, far = Infinity;
  dots.forEach((d, i) => {
    if (shown && !shown.has(d.event.id)) return;
    const k = Math.hypot(d.x - x, d.y - y);
    if (k < far) { far = k; best = i; }
  });
  return best;
}
