// Run: node --test app/test/wipe.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { APP_STORAGE_KEYS, wipeDeviceStorage } = require("../src/wipe.js");

/** A tiny in-memory Storage stand-in with the same surface the app uses. */
function fakeStorage(seed = {}) {
  const data = { ...seed };
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; },
    _data: data,
  };
}

test("wipeDeviceStorage removes every key the app writes", () => {
  const ls = fakeStorage({
    "greek-to-me:v1": '{"xp":120}',
    "skepsis.visit": '{"first":"2026-01-01"}',
    "skepsis-board-id": "abcdef123456",
    "skepsis.autostart": "1",
    "skepsis-star-v1": '{"clicked":true}',
  });
  const removed = wipeDeviceStorage(ls);
  for (const k of APP_STORAGE_KEYS) assert.equal(ls.getItem(k), null, `${k} must be gone`);
  assert.deepEqual(removed.sort(), APP_STORAGE_KEYS.slice().sort());
});

test("wipeDeviceStorage leaves keys the app does not own untouched", () => {
  const ls = fakeStorage({ "not-ours:keep": "stay", "skepsis-star-v1": "{}" });
  wipeDeviceStorage(ls);
  assert.equal(ls.getItem("not-ours:keep"), "stay");
});

test("test can fail: a broken wipe that misses a key is caught", () => {
  const broken = (ls) => { ls.removeItem("skepsis-star-v1"); return ["skepsis-star-v1"]; };
  const ls = fakeStorage({ "greek-to-me:v1": "x" });
  const removed = broken(ls);
  assert.notDeepEqual(removed.sort(), APP_STORAGE_KEYS.slice().sort());
  assert.equal(ls.getItem("greek-to-me:v1"), "x");
});
