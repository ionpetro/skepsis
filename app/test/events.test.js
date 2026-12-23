// Run: node --test app/test/
// Negative controls first: the validator must REFUSE rows that would poison
// the impression log, and the cap must keep localStorage bounded.
const test = require("node:test");
const assert = require("node:assert/strict");
const { Events } = require("../src/events.js");

test("a valid row round-trips the full schema", () => {
  const row = Events.impression({
    item_id: "bio", outcome: "correct", position_in_session: 3,
    dwell_ms: 1234.6, is_correct: true, answer_chosen: "bio", session_id: "s1",
    streak_state_at_time: 4,
  });
  assert.equal(row.item_id, "bio");
  assert.equal(row.outcome, "correct");
  assert.equal(row.position_in_session, 3);
  assert.equal(row.dwell_ms, 1235); // rounded, never fractional
  assert.equal(row.is_correct, true);
  assert.equal(row.session_id, "s1");
  assert.ok(/^\d{4}-\d{2}-\d{2}T/.test(row.presented_at), "presented_at is ISO");
});

test("negative control: unknown outcome is refused, not coerced", () => {
  assert.throws(() => Events.impression({ item_id: "bio", outcome: "sorta-fine" }), /bad outcome/);
});

test("negative control: a row with no item_id is refused", () => {
  assert.throws(() => Events.impression({ outcome: "correct" }), /item_id/);
});

test("negative control: negative or nonsense dwell becomes null, not a garbage number", () => {
  const row = Events.impression({ item_id: "bio", outcome: "skipped", dwell_ms: -50 });
  assert.equal(row.dwell_ms, null);
  const skip = Events.impression({ item_id: "bio", outcome: "skipped" });
  assert.equal(skip.is_correct, null);
});

test("append keeps the newest rows under the cap", () => {
  let log = [];
  for (let i = 0; i < 505; i++) log = Events.append(log, { item_id: `i${i}` });
  assert.equal(log.length, 500);
  assert.equal(log[log.length - 1].item_id, "i504");
  assert.equal(log[0].item_id, "i5");
});
