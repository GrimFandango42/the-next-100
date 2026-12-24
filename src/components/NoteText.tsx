import { data } from "../data";
import type { ForecastEvent } from "../schema";
import { useStore } from "../store";
import { splitLineIds } from "../views";

/** A check-in note with each line id shown as the line's title, opening its drawer. The stored note is unchanged. `plain` leaves the buttons out, for a clipped preview. */
export default function NoteText({ text, events = data.events, plain = false }: { text: string; events?: readonly ForecastEvent[]; plain?: boolean }) {
  const { select } = useStore();
  return <>{splitLineIds(text, events).map((p, i) => typeof p === "string" ? p : plain ? <em key={i}>{p.title}</em> : <button key={i} type="button" className="line-ref" onClick={() => select(p.id)}>{p.title}</button>)}</>;
}
