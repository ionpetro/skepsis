// Run: node --test app/test/analytics.test.js
// docs/analytics.md rule: "Never send what the user typed, or anything that identifies them."
// app.js is browser code with no DOM in node, so these checks read the source directly:
// they assert the typed-answer path never puts free text into resolve()'s analytics detail.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const appSrc = fs.readFileSync(path.join(__dirname, "..", "src", "app.js"), "utf8");

function functionBody(name) {
  const start = appSrc.indexOf(`function ${name}(`);
  assert.ok(start > -1, `${name}() exists in app.js`);
  const end = appSrc.indexOf("\n  function ", start + 1);
  return appSrc.slice(start, end > -1 ? end : undefined);
}

test("typed answers never send raw input to analytics", () => {
  const body = functionBody("drawType");
  const call = body.match(/resolve\(q, ok[^;]*\)/);
  assert.ok(call, "drawType() calls resolve()");
  assert.doesNotMatch(
    call[0],
    /chosen/,
    "the typed answer's chosen text must not reach resolve() and question_answered",
  );
  assert.doesNotMatch(
    body,
    /chosen:\s*(raw|input\.value|mathField\.value)/,
    "no raw typed text anywhere in drawType()'s analytics detail",
  );
});
