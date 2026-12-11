# MathLive + CAS spike result

Date: 2026-12-10
Workspace: `~/scratch/panhellenic-plan/math-input-spike/`

## Verdict

**Technically viable, but only with lazy-loaded external bundles.** Do not inline MathLive + nerdamer into the current single-file Skepsis app.

## What was proven

- `mathlive@0.111.4` loads directly in Chromium as an ES module.
- `<math-field virtual-keyboard-mode="auto" smart-fence>` renders correctly at mobile viewport 390×844.
- Playwright keyboard input works after those attributes are present.
- MathLive's virtual keyboard appears on mobile and is usable visually.
- `mf.getValue("ascii-math")` converts input into CAS-friendly text:
  - `x^2+2x+1` → `x^2+2x+1`
  - `\frac{x^2+1}{x+1}` → `(x^2+1)/(x+1)`
  - `\sqrt{x-2}+1` → `sqrt(x-2)+1`
  - `e^{2x}+\ln(x)` → `e^(2x)+ln (x)`
- A custom esbuild IIFE bundle exposes nerdamer in the browser successfully.
- Browser-side equivalence check worked:
  - input `2x+2` vs expected `2(x+1)` → difference `0`
  - input `x+2` vs expected `2(x+1)` → nonzero difference
- Node-side equivalence suite:
  - `2x+2` = `2(x+1)` accepted
  - `(4x+4)/2` = `2x+2` accepted
  - `x^2+2x+1` = `(x+1)^2` accepted
  - `(x^2-1)/(x-1)` simplifies to `x+1` accepted, but note domain subtlety
  - `x+1` ≠ `x+2` rejected

## Important caveats

1. **Nerdamer's shipped `dist/bundle.js` failed in Chromium** with `Invalid or unexpected token`. Rebundling `import nerdamer from 'nerdamer'` with esbuild fixed browser loading.
2. **Domain-sensitive algebra is dangerous.** CAS simplification says `(x²−1)/(x−1) − (x+1) = 0`, but the expressions are not equivalent at `x=1`. The checker must distinguish:
   - identical expression/value in a context where the domain already excludes the point
   - exact symbolic identity on the same domain
3. **Trig powers need normalization.** MathLive emits `sin ^2(x)+cos ^2(x)` for `\sin^2(x)+\cos^2(x)`. This must become `sin(x)^2+cos(x)^2` before CAS checking.
4. **A zero symbolic difference proves algebraic equality, not correct exam reasoning.** The app still needs steps, domain questions and theorem justification.
5. Playwright's first Ctrl+A replacement behavior was flaky once, but direct typing/input works. Needs real-device testing before public beta.

## Size measured

| Asset | Raw | gzip |
|---|---:|---:|
| `mathlive/mathlive.min.mjs` | 846,701 bytes | 229,123 bytes |
| custom `cas-bundle.js` (nerdamer through esbuild) | 597,209 bytes | 178,033 bytes |
| combined | 1,443,910 bytes | ~407 KB gzip |

This excludes fonts/CSS and the existing 254 KB uncompressed Skepsis HTML. It is too much for the initial page load, especially for students on mobile data.

## Recommended architecture

- Keep the core Skepsis app lightweight.
- Add math as a lazy-loaded course surface.
- When the learner first opens the math course, dynamically load:
  1. math content
  2. MathLive bundle
  3. CAS bundle only when the first symbolic-input exercise appears
- Add an esbuild preprocessing step for vendor bundles rather than inlining them into `dist/index.html`.
- Use MathLive's own static math elements if they are sufficient; do not add KaTeX unless rendering quality/features require it.
- Build a fixed equivalence test suite before accepting the CAS integration.

## Input/checking policy for v1

- Prefer structured exercise types where possible: steps, proof-order, error-spot, theorem-match.
- Use symbolic input only where production matters: derivative, inverse, limit result, integral, area setup.
- Store both expected expression and domain/context in every item.
- Acceptance layers:
  1. parse failure → “Δεν το διαβάζω ακόμα” feedback
  2. CAS equality → accepted only if domain/context allows
  3. numerical spot checks on valid domain samples as fallback/diagnostic
  4. common wrong forms matched to specific misconception feedback
- Never use a single numerical sample as proof of equality.

## Evidence files

- `mobile-focused.png`: mobile math field with virtual keyboard visible
- `index.html`: spike implementation
- `cas-entry.js`, `cas-bundle.js`: working browser CAS path
- `package.json`: exact package versions used

## Integration outcome, 2026-12-11

The spike is now integrated behind the `type` exercise type:

- `math-input.js` is produced at build time with esbuild and loaded only when a symbolic typed answer appears.
- Minified lazy asset: 1,407 KB uncompressed, about 398 KiB gzip. The main app shell grows only by the small loader/fallback code.
- MathLive KaTeX fonts are copied into `dist/fonts/` and `app/vercel/fonts/`; without them MathLive still renders but reports missing-font errors.
- Numeric answers can opt out with `cas: false`, so the first simple composition question does not pay the lazy-load cost.
- Exact plain-text input remains as the failure fallback if the lazy asset cannot load.
- Browser verification passed: equivalent forms (`2x+2` vs `2(x+1)`) compare true, a wrong expression compares false, a correct MathLive answer completes the pilot lesson, and a wrong MathLive answer produces wrong feedback rather than a pass.
