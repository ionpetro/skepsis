// Rung-2 experiment infrastructure: within-user per-lesson randomization with
// paired Bayesian analysis. See Research/ab-testing-tiny-scale.md and issue #30.
//
// Design constraints:
// - Off by default: nothing here sends anything anywhere. Assignment is pure math.
// - Deterministic: the same (experiment, user, unit) always lands in the same arm,
//   so arms are sticky across sessions without storing anything.
// - Paired analysis: each user contributes one (control, treatment) pair of rates,
//   so between-user noise cancels instead of doubling the sample requirement.
"use strict";

// ---------- deterministic hashing ----------

/** FNV-1a 32-bit hash of a string, returned as a non-negative integer. */
function fnv1a(str) {
  let h = 0x811c9dc5;
  const bytes = new TextEncoder().encode(str); // UTF-8, so non-ASCII ids hash correctly
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 0x01000193); // 32-bit FNV prime (odd)
  }
  // Avalanche finalizer (murmur3 fmix32): without it the low bits are linear in the
  // input bytes, and arm assignment by parity collapses for structured ids.
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/**
 * Sticky arm assignment for one experimental unit.
 * Same (experiment, user, unit) -> same arm forever, on every device state,
 * because it is derived from the identifiers alone, not from stored state.
 * @param {string} experiment  experiment name (e.g. "hint-copy-v1")
 * @param {string} unitId      the randomization unit id (user or user+unit key)
 * @param {number} [variants=2] number of arms (2 unless a bandit ladder says otherwise)
 * @param {string} [salt=""]   change this to re-randomize everyone for a new experiment
 * @returns {number} arm index in [0, variants)
 */
function assignArm(experiment, unitId, variants = 2, salt = "") {
  if (variants < 2) throw new Error("variants must be >= 2");
  return fnv1a(`${experiment}:${salt}:${unitId}`) % variants;
}

// ---------- paired Bayesian analysis (Beta-Binomial, Monte Carlo) ----------

/**
 * Sample from Gamma(shape, 1) via Marsaglia-Tsang (boost for shape < 1).
 * @param {number} shape
 * @param {() => number} rng uniform [0,1) source
 */
function gammaSample(shape, rng) {
  if (shape < 1) {
    const u = Math.max(rng(), 1e-12);
    return gammaSample(shape + 1, rng) * Math.pow(u, 1 / shape);
  }
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x, v;
    do {
      x = normal(rng);
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = Math.max(rng(), 1e-12);
    if (u < 1 - 0.0331 * x * x * x * v) return d * v;
    if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
}

/** Standard normal via Box-Muller. */
function normal(rng) {
  const u = Math.max(rng(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

/**
 * One draw from Beta(a, b) using two gamma draws.
 */
function betaSample(a, b, rng) {
  const x = gammaSample(a, rng);
  const y = gammaSample(b, rng);
  return x / (x + y);
}

/**
 * Paired Bayesian comparison of two arms on a binary metric.
 *
 * `pairs` is one entry per randomization unit with BOTH arms observed, e.g.
 *   [{ a: { s: 3, n: 5 }, b: { s: 4, n: 5 } }, ...]
 * where s = successes (completions) and n = chances (lessons served).
 *
 * Returns posterior summaries for pB - pA and a decision at the given alpha:
 * - `probBGreater`: P(pB > pA) under the posterior
 * - `expectedLoss`: E[max(pB - pA, 0)] if we ship A and E[max(pA - pB, 0)] if we ship B,
 *   i.e. the amount of conversion we expect to leave on the table with each choice
 * - `decision`: "ship_b" | "ship_a" | "keep_testing"
 *
 * A decision fires only when the probability gate AND the regret gate pass:
 * - probability gate: P(pB > pA) >= 1 - alpha
 * - regret gate: the expected conversion lost if we are wrong about B
 *   (E[max(pA - pB, 0)], in percentage points) is within `lossTolerance` pp.
 * Anything else is "keep_testing" — the honest default at our traffic.
 */
function pairedBayesian(pairs, opts = {}) {
  const alpha = opts.alpha ?? 0.05;
  const lossTolerance = opts.lossTolerance ?? 1; // max expected regret in absolute pp
  const samples = opts.samples ?? 20000;
  const rng = opts.rng ?? Math.random;

  let sA = 0, nA = 0, sB = 0, nB = 0;
  let discordantBFirst = 0, discordantAFirst = 0; // user-level sign counts, for the paired read
  for (const p of pairs) {
    sA += p.a.s; nA += p.a.n;
    sB += p.b.s; nB += p.b.n;
    if (p.a.n > 0 && p.b.n > 0 && p.a.s / p.a.n !== p.b.s / p.b.n) {
      if (p.b.s / p.b.n > p.a.s / p.a.n) discordantBFirst++; else discordantAFirst++;
    }
  }

  // Jeffreys prior Beta(0.5, 0.5): weak, and well-behaved at 0/1 extremes.
  const prior = 0.5;
  const draws = [];
  for (let i = 0; i < samples; i++) {
    const pA = betaSample(prior + sA, prior + (nA - sA), rng);
    const pB = betaSample(prior + sB, prior + (nB - sB), rng);
    draws.push(pB - pA);
  }
  draws.sort((x, y) => x - y);
  const q = (p) => draws[Math.min(draws.length - 1, Math.max(0, Math.floor(p * draws.length)))];
  let probBGreater = 0, regretIfShipB = 0, regretIfShipA = 0;
  for (const d of draws) {
    if (d > 0) probBGreater++;
    regretIfShipB += Math.max(-d, 0); // switching to B when A was better
    regretIfShipA += Math.max(d, 0);  // staying on A when B was better
  }
  probBGreater /= samples;
  regretIfShipB /= samples;
  regretIfShipA /= samples;

  const decision =
    probBGreater >= 1 - alpha && regretIfShipB * 100 <= lossTolerance ? "ship_b" :
    1 - probBGreater >= 1 - alpha && regretIfShipA * 100 <= lossTolerance ? "ship_a" :
    "keep_testing";

  return {
    probBGreater,
    deltaCI: [q(alpha / 2), q(1 - alpha / 2)],
    regretIfShipB_pp: regretIfShipB * 100,
    regretIfShipA_pp: regretIfShipA * 100,
    users: pairs.length,
    nA, nB, sA, sB,
    discordantBFirst, discordantAFirst,
    decision,
  };
}

module.exports = { assignArm, pairedBayesian, fnv1a };
