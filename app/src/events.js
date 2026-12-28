// Impression events: the append-only log every personalization mechanism reads.
// Pure logic only — no DOM, no storage. app.js owns persistence and UI.
//
// Schema (Research §4, x-algorithm-stealable-mechanisms.md):
//   item_id, presented_at, position_in_session, dwell_ms, outcome,
//   answer_chosen, is_correct, session_id, streak_state_at_time

const OUTCOMES = ["complete", "correct", "incorrect", "skipped", "quit_mid_step", "replay"];

/** Validate + normalize one impression row. Throws on rows that would poison the log:
 *  a bad outcome or a row with no item is refused, never silently coerced. */
function impression(fields) {
  const f = fields || {};
  if (!OUTCOMES.includes(f.outcome)) throw new Error(`events: bad outcome "${f.outcome}"`);
  if (!f.item_id) throw new Error("events: item_id required");
  const dwell = Number.isFinite(f.dwell_ms) && f.dwell_ms >= 0 ? Math.round(f.dwell_ms) : null;
  return {
    item_id: f.item_id,
    outcome: f.outcome,
    presented_at: typeof f.presented_at === "string" ? f.presented_at : new Date().toISOString(),
    position_in_session: Number.isFinite(f.position_in_session) ? f.position_in_session : null,
    dwell_ms: dwell,
    answer_chosen: f.answer_chosen === undefined ? null : f.answer_chosen,
    is_correct: f.is_correct === undefined ? null : !!f.is_correct,
    session_id: f.session_id || null,
    streak_state_at_time: Number.isFinite(f.streak_state_at_time) ? f.streak_state_at_time : null,
  };
}

/** Append with a hard cap so localStorage can never bloat. Returns a new array. */
function append(log, row, cap = 500) {
  const next = (Array.isArray(log) ? log : []).concat([row]);
  return next.length > cap ? next.slice(next.length - cap) : next;
}

const Events = { OUTCOMES, impression, append };
if (typeof module !== "undefined") module.exports = { Events };
