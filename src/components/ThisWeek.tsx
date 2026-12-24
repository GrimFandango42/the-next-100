import { useState } from "react";
import { data } from "../data";
import { MARKET_HISTORY, MARKET_LINKS, isThin, latestRow, shortDate, venueName, type HistoryRow, type MarketLink } from "../markets";
import { DOMAIN_META, type ChangelogEntry, type ForecastEvent } from "../schema";
import { STATUS_LABEL } from "../lib";
import { useStore } from "../store";
import { checkinDates, comingDue, editedSince, gapMoves, latestCheckin, movesByCheckin, movesSince, pct, resolvedSince, signedPoints, sinceFor, type CheckinMoves } from "../views";
import NoteText from "./NoteText";
import OddsBar from "./OddsBar";
import { when } from "./StoryJourney";

interface Props {
  events?: readonly ForecastEvent[];
  changelog?: readonly ChangelogEntry[];
  links?: readonly MarketLink[];
  rows?: readonly HistoryRow[];
  /** Overrides the stored edition (tests). */
  lastSeen?: string | null;
}

const MONTH = (iso: string) => shortDate(iso).split(" ")[0];

/** One column per check-in and one arrow per line whose odds moved that day. An empty column is a check-in that held everything. */
function Pulse({ checkins }: { checkins: readonly CheckinMoves[] }) {
  const COL = 28, STEP = 9, tall = Math.max(4, ...checkins.map((c) => c.moves.length));
  const base = tall * STEP + 6, w = checkins.length * COL, h = base + 38;
  const total = checkins.reduce((n, c) => n + c.moves.length, 0), quiet = checkins.filter((c) => c.moves.length === 0).length;
  return (
    <figure className="pulse-fig">
      <svg viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: w * 1.25 }} role="img" aria-label={checkins.map((c) => `${shortDate(c.date)}: ${c.moves.length ? `${c.moves.length} moved` : "none"}`).join("; ")}>
        <line x1={0} x2={w} y1={base} y2={base} className="pulse-base" />
        {checkins.map((c, i) => {
          const x = i * COL + COL / 2;
          return (
            <g key={c.date}>
              {c.moves.map((m, k) => { const y = base - 6 - k * STEP, up = m.to > m.from; return <path key={m.event.id + k} className={up ? "pulse-up" : "pulse-down"} d={up ? `M${x - 5} ${y + 3}h10l-5 -7z` : `M${x - 5} ${y - 4}h10l-5 7z`} />; })}
              {c.moves.length === 0 && <circle className="pulse-held" cx={x} cy={base - 5} r={1.8} />}
              <text x={x} y={base + 15} textAnchor="middle">{Number(c.date.slice(8))}</text>
              {(i === 0 || MONTH(c.date) !== MONTH(checkins[i - 1].date)) && <text x={x} y={base + 31} textAnchor="middle">{MONTH(c.date)}</text>}
            </g>
          );
        })}
      </svg>
      <figcaption>▲ odds went up, ▼ down. {total} moves in {checkins.length} check-ins; {quiet} held every line.</figcaption>
    </figure>
  );
}

/** This week: the latest check-in, then what changed since the reader's last visit, which market gaps moved, and what comes due next. Every item opens its line's drawer. */
export default function ThisWeek({ events = data.events, changelog = data.changelog, links = MARKET_LINKS, rows = MARKET_HISTORY, lastSeen }: Props) {
  const store = useStore();
  const [full, setFull] = useState(false);
  const seen = lastSeen === undefined ? store.lastSeen : lastSeen;
  const entry = latestCheckin(changelog);
  const checkins = checkinDates(changelog);
  const lastCheckin = entry?.date ?? data.meta.lastCheckin;
  const since = sinceFor(seen, lastCheckin, checkins, data.meta.written);
  const moved = movesSince(events, since.date);
  const resolved = resolvedSince(events, since.date);
  // A graded line is already listed as resolved.
  const edited = editedSince(events, since.date).filter((x) => !resolved.includes(x.event));
  const gaps = gapMoves(events, links, rows, checkins, data.meta.written);
  const due = comingDue(events);
  const pulse = movesByCheckin(events, checkins);
  const lastMoved = moved.length === 0 ? pulse.filter((c) => c.moves.length > 0).at(-1) : undefined;
  const open = (id: string) => store.select(id);
  const span = since.mode === "visit" ? `since your last visit (check-ins after ${shortDate(since.date)})` : `at the ${shortDate(since.checkin)} check-in`;
  const dot = (e: ForecastEvent) => <i className="wk-dot" aria-hidden="true" style={{ background: DOMAIN_META[e.domain].color }} />;

  return (
    <main className="view-main week-view" aria-labelledby="week-title">
      <header className="view-head week-head">
        <div className="eyebrow">This week · check-in of {entry ? shortDate(entry.date) : shortDate(lastCheckin)}, {lastCheckin.slice(0, 4)}</div>
        <h1 id="week-title" tabIndex={-1}>{entry?.headline ?? "No check-in yet."}</h1>
        {entry && <p id="week-body" className={"week-body" + (entry.body.length > 420 && !full ? " clamped" : "")}><NoteText text={entry.body} events={events} plain={entry.body.length > 420 && !full} /></p>}
        {entry && entry.body.length > 420 && <button type="button" className="week-more" aria-expanded={full} aria-controls="week-body" onClick={() => setFull(!full)}>{full ? "Show less" : "Read the whole check-in"}</button>}
      </header>

      {moved.length === 0 && resolved.length === 0 ? (
        <p className="wk-quiet" data-card="quiet">Nothing moved and nothing resolved {span}.</p>
      ) : (
        <div className="wk-grid">
          <section className="wk-card" data-card="moved" aria-labelledby="wk-moved">
            <h2 id="wk-moved">Moved {span}</h2>
            {moved.length === 0 ? <p className="wk-none">No line moved.</p> : (
              <ul className="wk-list">
                {moved.map((m) => (
                  <li key={m.event.id}>
                    <button type="button" className="wk-item" data-line={m.event.id} onClick={() => open(m.event.id)}>
                      <span className="wk-title">{dot(m.event)}{m.event.title}</span>
                      <span className="wk-move mono"><span className="was">{pct(m.from)}</span> → <b className={m.to > m.from ? "up" : "down"}>{pct(m.to)}</b> <small>{signedPoints(m.to - m.from)} pts</small></span>
                      <span className="wk-reason">{m.reason}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
          {resolved.length > 0 && (
            <section className="wk-card" data-card="resolved" aria-labelledby="wk-resolved">
              <h2 id="wk-resolved">Resolved {span}</h2>
              <ul className="wk-list">
                {resolved.map((e) => (
                  <li key={e.id}>
                    <button type="button" className="wk-item" data-line={e.id} onClick={() => open(e.id)}>
                      <span className="wk-title">{dot(e)}{e.title}</span>
                      <span className="wk-move"><span className={"pill status " + e.status}>{STATUS_LABEL[e.status]}</span> <small className="mono">{e.resolvedOn}</small></span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      <div className="wk-grid">
        {edited.length > 0 && (
          <section className="wk-card" data-card="edited" aria-labelledby="wk-edited">
            <h2 id="wk-edited">Added or reworded {span}</h2>
            <ul className="wk-list">
              {edited.slice(0, 8).map((x) => (
                <li key={x.event.id}>
                  <button type="button" className="wk-item" data-line={x.event.id} onClick={() => open(x.event.id)}>
                    <span className="wk-title">{dot(x.event)}{x.event.title}</span>
                    <span className="wk-reason">{shortDate(x.date)}: {x.change}{x.count > 1 ? ` (and ${x.count - 1} more)` : ""}</span>
                  </button>
                </li>
              ))}
            </ul>
            {edited.length > 8 && <p className="wk-none">And {edited.length - 8} more. Each line's drawer keeps its full history.</p>}
          </section>
        )}
        {pulse.some((c) => c.moves.length > 0) && (
          <section className="wk-card" data-card="pulse" aria-labelledby="wk-pulse">
            <h2 id="wk-pulse">Odds moved, check-in by check-in</h2>
            <Pulse checkins={pulse.slice(-12)} />
            {lastMoved && (
              <>
                <h3 className="wk-sub">Last to move, {shortDate(lastMoved.date)}</h3>
                <ul className="wk-list">
                  {lastMoved.moves.slice(0, 3).map((m) => (
                    <li key={m.event.id}>
                      <button type="button" className="wk-item" data-line={m.event.id} onClick={() => open(m.event.id)}>
                        <span className="wk-title">{dot(m.event)}{m.event.title}</span>
                        <span className="wk-move mono"><span className="was">{pct(m.from)}</span> → <b>{pct(m.to)}</b> <small>{signedPoints(m.to - m.from)} pts</small></span>
                        <span className="wk-reason">{m.reason}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}
        {gaps.moves.length > 0 && gaps.baseline && (
          <section className="wk-card" data-card="gaps" aria-labelledby="wk-gaps">
            <h2 id="wk-gaps">Gaps with the markets that moved 10 points or more since {shortDate(gaps.baseline)}</h2>
            <ul className="wk-list">
              {gaps.moves.map((g) => (
                <li key={g.event.id}>
                  <button type="button" className="wk-item" data-line={g.event.id} onClick={() => open(g.event.id)}>
                    <span className="wk-title">{dot(g.event)}{g.event.title}</span>
                    <span className="wk-move mono">gap <span className="was">{signedPoints(g.then)}</span> → <b>{signedPoints(g.now)}</b> pts</span>
                    <span className="wk-reason">Forecast {pct(g.forecast)}, {venueName(g.link)} {pct(g.market)} on {shortDate(g.date)}{isThin(g.link, latestRow(g.link, rows)) ? ", a thin market" : ""}.</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="wk-card" data-card="due" aria-labelledby="wk-due">
          <h2 id="wk-due">Coming due next</h2>
          <ul className="wk-list">
            {due.map((e) => (
              <li key={e.id}>
                <button type="button" className="wk-item" data-line={e.id} onClick={() => open(e.id)}>
                  <span className="wk-title">{dot(e)}{e.title}</span>
                  <span className="wk-move mono">{when(e)} · <b>{e.probability != null ? pct(e.probability) : "—"}</b></span>
                  <OddsBar event={e} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
