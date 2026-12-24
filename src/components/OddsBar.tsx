import { data } from "../data";
import { forecastSeries } from "../markets";
import type { ForecastEvent } from "../schema";
import { pct } from "../views";

/** A line's odds as a length out of 100, with a mark where they stood when the forecast was written if they have moved since. */
export default function OddsBar({ event, note = false }: { event: ForecastEvent; note?: boolean }) {
  const series = forecastSeries(event, data.meta.written, [], data.meta.lastCheckin);
  if (!series) return null;
  const launch = series.steps[0].p;
  const moved = pct(launch) !== pct(series.end);
  return (
    <span className="odds-bar">
      <span className="ob-track" aria-hidden="true"><i className="ob-fill" style={{ width: pct(series.end) }} />{moved && <i className="ob-was" style={{ left: pct(launch) }} />}</span>
      {note && moved && <small>{series.end > launch ? "Up" : "Down"} from {pct(launch)} when written</small>}
    </span>
  );
}
