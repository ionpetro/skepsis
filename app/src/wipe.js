// Every localStorage key the web app writes, in one place, so "Reset my data"
// can be proven to erase all of them (see app/test/wipe.test.js).
// Progress, visit bookkeeping and the star prompt: nothing else is ever written.
const APP_STORAGE_KEYS = [
  "greek-to-me:v1", // lesson progress, XP, streak, settings
  "skepsis.visit", // first/last visit day, first source
  "skepsis-board-id", // random id that seeds your anonymous all-time board name
  "skepsis.autostart", // one-shot flag: welcome already auto-started once
  "skepsis-star-v1", // GitHub star prompt shown/clicked
];

/**
 * Remove every key the app writes from a storage area. Returns the keys removed.
 * Keys not owned by the app are never touched (tested in app/test/wipe.test.js).
 * @param {Storage} ls a localStorage-like object (injectable so tests can stub it)
 */
function wipeDeviceStorage(ls) {
  const removed = [];
  for (const k of APP_STORAGE_KEYS) {
    try { ls.removeItem(k); removed.push(k); } catch { /* a blocked key must not stop the rest */ }
  }
  return removed;
}

if (typeof module !== "undefined") module.exports = { APP_STORAGE_KEYS, wipeDeviceStorage };
