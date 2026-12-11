// Lazy-loaded symbolic math input bundle. Kept out of the main inline app because MathLive + CAS
// cost roughly 400 KB gzip together; only typed math answers pay that cost.
import "mathlive";
import nerdamer from "nerdamer";

function normalizeAsciiMath(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\b(sin|cos|tan)\s*\^2\s*\(([^()]+)\)/g, "$1($2)^2")
    .replace(/\s+/g, "")
    .replace(/\*\*/g, "^")
    .replace(/[−–—]/g, "-");
}

function expressionsEqual(given, expected) {
  const a = normalizeAsciiMath(given);
  const b = normalizeAsciiMath(expected);
  if (!a || !b) return false;
  if (a === b) return true;
  try {
    return nerdamer(`simplify((${a})-(${b}))`).toString() === "0";
  } catch {
    return false;
  }
}

window.SkepsisMath = {
  normalizeAsciiMath,
  expressionsEqual,
  version: { mathlive: "0.111.4", nerdamer: "2.1.0" },
};
