// Run: node --test test/
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { COURSE } = require("../src/content.js");
const { Engine: E } = require("../src/engine.js");

const IX = E.indexCourse(COURSE);
const all = [...IX.items.values()];

test("item ids are unique", () => {
  const ids = COURSE.units.flatMap((u) => u.lessons.flatMap((l) => l.items.map((i) => i.id)));
  assert.equal(new Set(ids).size, ids.length);
});

test("every item has the fields its kind needs", () => {
  for (const it of all) {
    assert.ok(it.say, `${it.id}: say`);
    if (it.kind === "root") {
      for (const k of ["root", "gr", "tr", "m", "hook"]) assert.ok(it[k], `${it.id}: ${k}`);
      assert.ok(it.ex.length >= 3, `${it.id}: needs 3 examples (2 taught, 1 held back)`);
    } else if (it.kind === "idea") {
      for (const k of ["term", "gr", "tr", "lit", "m", "story", "tex", "work"]) assert.ok(it[k], `${it.id}: ${k}`);
      assert.equal(it.q.w.length, 3, `${it.id}: 3 wrong answers`);
      assert.ok(!it.q.w.includes(it.q.a), `${it.id}: answer listed as wrong`);
    } else if (it.kind === "origin") {
      assert.equal(typeof it.greek, "boolean");
      assert.ok(it.w && it.from);
    } else assert.fail(`${it.id}: unknown kind ${it.kind}`);
  }
});

function assertGreekSpelling(gr, where) {
  assert.ok(/\p{Script=Greek}/u.test(gr), `${where}: no Greek letter in '${gr}'`);
  assert.ok(!/\p{Script=Latin}/u.test(gr), `${where}: Latin letter in '${gr}'`);
  assert.ok(!/\p{Script=Cyrillic}/u.test(gr), `${where}: Cyrillic letter in '${gr}'`);
}

test("the Greek spelling check rejects Latin and Cyrillic lookalikes", () => {
  for (const bad of ["logos", "λóγος", "λоγος"]) {
    assert.throws(() => assertGreekSpelling(bad, "bad-fixture"), assert.AssertionError);
  }
  assert.doesNotThrow(() => assertGreekSpelling("λόγος", "good-fixture"));
});

test("every Greek spelling (gr) uses Greek letters", () => {
  for (const it of all) {
    if (!it.gr) continue;
    assertGreekSpelling(it.gr, it.id);
  }
});

test("example words spell out exactly from their tiles", () => {
  for (const r of IX.roots) for (const [w, , parts] of r.ex) {
    assert.equal(parts.join("").toLowerCase(), w.toLowerCase(), `${r.id}: ${parts.join("+")} != ${w}`);
  }
});

test("root meanings are distinct so multiple choice is fair", () => {
  const ms = IX.roots.map((r) => r.m);
  assert.equal(new Set(ms).size, ms.length);
});

test("no two roots share the same Greek spelling", () => {
  const byGreek = new Map();
  for (const r of IX.roots) {
    const prior = byGreek.get(r.gr);
    assert.equal(prior, undefined, `${r.id}: Greek spelling '${r.gr}' already used by ${prior}`);
    byGreek.set(r.gr, r.id);
  }
});

function checkQ(q, where) {
  if (q.type === "mcq") {
    assert.ok(q.options.includes(q.answer), `${where}: answer missing (${q.prompt})`);
    assert.equal(new Set(q.options).size, q.options.length, `${where}: duplicate options`);
    assert.ok(q.options.length >= (q.warmup ? 2 : 3), `${where}: too few options`); // a warm-up offers only the word's own parts
  } else if (q.type === "build") {
    for (const p of q.answer) assert.ok(q.tiles.includes(p), `${where}: tile ${p} missing`);
    assert.ok(q.tiles.length > q.answer.length, `${where}: no distractor tiles`);
  } else if (q.type === "match") {
    assert.ok(q.pairs.length >= 3 && q.pairs.length <= 4, where);
    assert.equal(new Set(q.pairs.map((p) => p[0])).size, q.pairs.length, `${where}: duplicate left`);
    assert.equal(new Set(q.pairs.map((p) => p[1])).size, q.pairs.length, `${where}: duplicate right`);
  } else if (q.type === "tf") assert.equal(typeof q.answer, "boolean");
}

test("every lesson and roundup builds valid questions across many seeds", () => {
  const s = E.freshState();
  for (let seed = 1; seed <= 60; seed++) {
    for (const l of IX.lessons) {
      const steps = E.buildLesson(IX, s, l.id, seed);
      const scored = steps.filter((q) => q.type !== "intro" && q.type !== "intro-origin" && !q.guess);
      assert.ok(scored.length >= 5 && scored.length <= 10, `${l.id}: ${scored.length} scored steps`);
      steps.forEach((q, i) => checkQ(q, `${l.id}#${i} seed ${seed}`));
      const roots = l.items.filter((x) => x.kind === "root").length;
      if (roots >= 2) assert.ok(steps.filter((q) => q.label === "New word: decode it").length >= 2, `${l.id}: needs 2 transfer items`);
    }
    for (const u of COURSE.units) E.buildRoundup(IX, s, u.id, seed).forEach((q, i) => checkQ(q, `${u.id} roundup #${i}`));
  }
});

test("the first lesson's warm-up taps a neutral word everybody knows: telephone (tele = far)", () => {
  const s = E.freshState();
  for (let seed = 1; seed <= 20; seed++) {
    const steps = E.buildLesson(IX, s, "u1l0", seed, { short: true });
    const w = steps[0];
    assert.ok(w.warmup && w.guess && w.type === "mcq", "first step is the warm-up tap");
    assert.equal(w.word, "telephone", `seed ${seed}: warm-up word`);
    assert.equal(w.answer, "tele", `seed ${seed}: warm-up answer`);
    assert.ok(w.options.includes("tele"), `seed ${seed}: tele is one of the parts`);
    assert.ok(w.prompt.includes("far, at a distance"), `seed ${seed}: the hint names the meaning`);
  }
});

test("the short first lesson opens with a one-tap warm-up, skips the guess and practice, keeps intros, checks and the match", () => {
  const s = E.freshState();
  for (let seed = 1; seed <= 30; seed++) {
    const steps = E.buildLesson(IX, s, "u1l1", seed, { short: true });
    assert.ok(steps.length <= 9, `short lesson has ${steps.length} steps`);
    const w = steps[0];
    assert.ok(w.warmup && w.guess && w.type === "mcq", "starts with an ungraded warm-up tap");
    assert.ok(w.options.includes(w.answer) && w.options.length >= 2, "warm-up answer is one of the word's parts");
    assert.ok(!steps.slice(1).some((q) => q.guess), "no other guess question");
    assert.equal(steps[1].type, "intro", "then teaches");
    steps.forEach((q, i) => checkQ(q, `short#${i} seed ${seed}`));
  }
});

test("practice and rodeo work for a learner with progress", () => {
  const s = E.freshState();
  for (const it of all.slice(0, 20)) E.learn(s, it.id, "2026-10-01");
  const steps = E.buildPractice(IX, s, 7);
  assert.ok(steps.length >= 6);
  steps.forEach((q, i) => checkQ(q, `practice #${i}`));
  const r = E.rng(3);
  for (let i = 0; i < 200; i++) checkQ(E.rodeoQuestion(IX, s, r), `rodeo #${i}`);
  // brand-new learner still gets rodeo questions
  for (let i = 0; i < 50; i++) checkQ(E.rodeoQuestion(IX, E.freshState(), r), `rodeo new #${i}`);
});

test("weekends never break a streak", () => {
  const s = E.freshState();
  E.touchStreak(s, "2026-10-30"); // Fri
  E.touchStreak(s, "2026-11-02"); // Mon
  assert.equal(s.streak, 2);
  assert.equal(s.freezes, 1, "no freeze used over a weekend");
});

test("a missed weekday uses a freeze, two missed reset", () => {
  const s = E.freshState();
  E.touchStreak(s, "2026-11-02"); // Mon
  const a = E.touchStreak(s, "2026-11-04"); // Wed, missed Tue
  assert.equal(a.usedFreeze, 1);
  assert.equal(s.streak, 2);
  const b = E.touchStreak(s, "2026-11-07"); // Sat, missed Thu + Fri, no freezes left this week
  assert.ok(b.reset);
  assert.equal(s.streak, 1);
});

test("same-day activity doesn't double count", () => {
  const s = E.freshState();
  E.touchStreak(s, "2026-11-02");
  E.touchStreak(s, "2026-11-02");
  assert.equal(s.streak, 1);
});

test("leitner boxes climb on time and drop on a miss", () => {
  const s = E.freshState();
  E.learn(s, "tele", "2026-11-02");
  assert.equal(s.items.tele.due, "2026-11-03");
  E.grade(s, "tele", true, "2026-11-03");
  assert.equal(s.items.tele.box, 2);
  assert.equal(s.items.tele.due, "2026-11-06");
  E.grade(s, "tele", true, "2026-11-04"); // early review: no promotion
  assert.equal(s.items.tele.box, 2);
  E.grade(s, "tele", false, "2026-11-06");
  assert.equal(s.items.tele.box, 1);
  assert.equal(s.items.tele.due, "2026-11-07");
});

test("week xp only counts this week", () => {
  const s = E.freshState();
  E.addXp(s, "2026-10-30", 10); // Fri, previous week
  E.addXp(s, "2026-11-02", 15); // Mon
  assert.equal(E.weekXp(s, "2026-11-03"), 15);
  assert.equal(E.weekKey("2026-11-08"), "2026-11-02"); // Sunday belongs to the week starting Monday
});

test("date math handles leap years and DST noon safety", () => {
  // Leap year 2024
  assert.equal(E.addDays("2024-02-28", 1), "2024-02-29");
  assert.equal(E.addDays("2024-02-29", 1), "2024-03-01");
  assert.equal(E.daysBetween("2024-02-28", "2024-03-01"), 2);

  // Non-leap year 2025
  assert.equal(E.addDays("2025-02-28", 1), "2025-03-01");
  assert.equal(E.daysBetween("2025-02-28", "2025-03-01"), 1);

  // Negative days
  assert.equal(E.addDays("2024-03-01", -1), "2024-02-29");
  assert.equal(E.daysBetween("2026-11-05", "2026-11-02"), -3);
});

test("liveStreak calculates current standing without mutating state", () => {
  const s = E.freshState();
  assert.equal(E.liveStreak(s, "2026-11-02"), 0);

  E.touchStreak(s, "2026-11-02"); // Mon, streak 1
  assert.equal(E.liveStreak(s, "2026-11-02"), 1);
  assert.equal(E.liveStreak(s, "2026-11-03"), 1); // 0 missed weekdays between Mon and Tue

  // Missed Tuesday, checked on Wednesday with 1 freeze available
  assert.equal(E.liveStreak(s, "2026-11-04"), 1);

  // Missed Tuesday and Wednesday, checked on Thursday (exceeds 1 freeze)
  assert.equal(E.liveStreak(s, "2026-11-05"), 0);
});

test("streak milestones award freezes capped at MAX_FREEZES and preserve bestStreak", () => {
  const s = E.freshState();
  s.freezes = 0; // depleted freeze
  s.freezeWeek = "2026-11-02";

  // Build 7-day streak
  let day = "2026-11-02"; // Mon
  for (let i = 0; i < 7; i++) {
    E.touchStreak(s, day);
    day = E.addDays(day, 1);
  }
  assert.equal(s.streak, 7);
  assert.equal(s.bestStreak, 7);
  assert.equal(s.freezes, 1, "streak of 7 awards 1 freeze");

  // Build up to 14-day streak
  for (let i = 0; i < 7; i++) {
    E.touchStreak(s, day);
    day = E.addDays(day, 1);
  }
  assert.equal(s.streak, 14);
  assert.equal(s.freezes, 2, "streak of 14 awards 2nd freeze");

  // 21-day streak does not exceed MAX_FREEZES (2)
  for (let i = 0; i < 7; i++) {
    E.touchStreak(s, day);
    day = E.addDays(day, 1);
  }
  assert.equal(s.streak, 21);
  assert.equal(s.freezes, 2, "freezes capped at MAX_FREEZES");

  // Clock skew: a date far behind the saved day was a wrong clock. The streak is kept (not reset to 1)
  // and the saved day re-anchors to today, so the next real day continues the streak.
  const skew = E.touchStreak(s, "2026-10-01");
  assert.equal(skew.streakUp, false);
  assert.equal(skew.reset, false);
  assert.equal(s.streak, 21);
  assert.equal(s.lastDay, "2026-10-01");
  assert.equal(s.bestStreak, 21);
  E.touchStreak(s, "2026-10-02");
  assert.equal(s.streak, 22);

  // Travel west: the saved day is tomorrow on this device. It counts as already practiced today.
  const t = E.freshState(); t.streak = 5; t.lastDay = "2026-11-18";
  assert.equal(E.liveStreak(t, "2026-11-17"), 5);
  E.touchStreak(t, "2026-11-17");
  assert.equal(t.streak, 5);
  assert.equal(t.lastDay, "2026-11-18");
});

test("weekly freeze replenishment does not decrease earned freezes", () => {
  const s = E.freshState();
  s.freezes = 2;
  s.freezeWeek = "2026-11-02";

  // Activity in new week starting 2026-11-09
  E.touchStreak(s, "2026-11-09");
  assert.equal(s.freezes, 2, "rollover keeps balance when >= 1");

  // When depleted to 0, rollover resets to 1
  s.freezes = 0;
  E.touchStreak(s, "2026-11-16");
  assert.equal(s.freezes, 1, "rollover refills to 1 when depleted");
});

test("leitner box climbs to box 5 and drops to box 1 on miss", () => {
  const s = E.freshState();
  const id = "tele";
  let day = "2026-11-01";

  E.learn(s, id, day);
  assert.equal(s.items[id].box, 1);
  assert.equal(s.items[id].due, "2026-11-02");

  // Box 1 -> 2 (+3 days)
  day = "2026-11-02";
  E.grade(s, id, true, day);
  assert.equal(s.items[id].box, 2);
  assert.equal(s.items[id].due, "2026-11-05");

  // Box 2 -> 3 (+7 days)
  day = "2026-11-05";
  E.grade(s, id, true, day);
  assert.equal(s.items[id].box, 3);
  assert.equal(s.items[id].due, "2026-11-12");

  // Box 3 -> 4 (+14 days)
  day = "2026-11-12";
  E.grade(s, id, true, day);
  assert.equal(s.items[id].box, 4);
  assert.equal(s.items[id].due, "2026-11-26");

  // Box 4 -> 5 (+30 days)
  day = "2026-11-26";
  E.grade(s, id, true, day);
  assert.equal(s.items[id].box, 5);
  assert.equal(s.items[id].due, "2026-12-26");

  // Box 5 stays at box 5 (+30 days)
  day = "2026-12-26";
  E.grade(s, id, true, day);
  assert.equal(s.items[id].box, 5);
  assert.equal(s.items[id].due, "2027-01-25");
  assert.equal(s.items[id].right, 5);

  // Early review before due date does not change box or push due date
  E.grade(s, id, true, "2027-01-10");
  assert.equal(s.items[id].box, 5);
  assert.equal(s.items[id].due, "2027-01-25");

  // Miss drops back to box 1 (+1 day)
  E.grade(s, id, false, day);
  assert.equal(s.items[id].box, 1);
  assert.equal(s.items[id].due, "2026-12-27");
  assert.equal(s.items[id].wrong, 1);
});

test("course navigation unlock progression", () => {
  const s = E.freshState();
  const nodes = E.pathNodes(IX);

  // First lesson unlocked
  assert.ok(E.isUnlocked(IX, s, nodes[0].id));
  assert.equal(E.nextNode(IX, s).id, nodes[0].id);
  assert.equal(E.isUnlocked(IX, s, nodes[1].id), false);

  // Completing first unlocks second
  s.done[nodes[0].id] = { perfect: true, at: "2026-11-02" };
  assert.ok(E.isUnlocked(IX, s, nodes[1].id));
  assert.equal(E.nextNode(IX, s).id, nodes[1].id);
});

test("badges trigger under exact threshold conditions", () => {
  const s = E.freshState();
  const today = "2026-11-02";

  // First Drachma & Flawless
  s.done["u1l1"] = { perfect: true, at: today };
  let awarded = E.awardBadges(s, today).map((b) => b.id);
  assert.ok(awarded.includes("first"));
  assert.ok(awarded.includes("perfect"));

  // No duplicate award
  assert.equal(E.awardBadges(s, today).length, 0);

  // Streak badges
  s.bestStreak = 7;
  awarded = E.awardBadges(s, today).map((b) => b.id);
  assert.ok(awarded.includes("streak3"));
  assert.ok(awarded.includes("streak7"));
});

test("content integrity: ideas have prompts, answers and distinct origin words", () => {
  for (const it of all) {
    if (it.kind === "idea") {
      assert.ok(it.q && typeof it.q.prompt === "string" && it.q.prompt.length > 5, `${it.id}: valid q.prompt`);
      assert.ok(typeof it.q.a === "string" && it.q.a.length > 0, `${it.id}: non-empty q.a`);
    } else if (it.kind === "root") {
      for (const [w, def, parts] of it.ex) {
        assert.ok(typeof def === "string" && def.length > 0, `${it.id} ${w}: definition missing`);
        assert.ok(Array.isArray(parts) && parts.length >= 1, `${it.id} ${w}: parts missing`);
        for (const p of parts) assert.ok(p && p.trim() === p, `${it.id}: clean tile '${p}'`);
      }
    }
  }
  const origins = IX.origins.map((o) => o.w.toLowerCase());
  assert.equal(new Set(origins).size, origins.length, "origin words must be unique");
});

test("the welcome bubble types out, and honours reduced motion", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "src", "app.js"), "utf8");
  assert.ok(src.includes('id="welcome-bubble"'), "welcome bubble has the typing hook");
  assert.ok(/function typewrite/.test(src), "typewrite exists");
  assert.ok(/typewrite\(\$\("#welcome-bubble"\)\)/.test(src), "warm-up step triggers the typing");
  const fn = src.slice(src.indexOf("function typewrite"), src.indexOf("function typewrite") + 1600);
  assert.ok(fn.includes("prefers-reduced-motion: reduce"), "typewrite checks reduced motion");
  assert.ok(fn.includes("clearTimeout"), "typewrite cleans up its timer");
  assert.ok(fn.includes("Math.random"), "typewrite varies the rhythm (human, not metronome)");
  assert.ok(fn.includes('",;"') && fn.includes('".!?"'), "typewrite pauses at punctuation");
});

test("short MCQ options go side by side on desktop, longer ones keep rows", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "src", "app.js"), "utf8");
  assert.ok(src.includes('options${cols}'), "drawMcq adds the cols class to the options grid");
  assert.ok(src.includes('o.length <= 14'), "cols applies only to short option text");
  const css = fs.readFileSync(path.join(__dirname, "..", "src", "style.css"), "utf8");
  const desktop = css.slice(css.indexOf("@media (min-width: 1024px)"));
  for (const rule of [".options.cols { grid-template-columns", ".lesson-inner { max-width: 720px", ".stage { padding-top: 72px", ]) {
    assert.ok(desktop.includes(rule), `desktop block has: ${rule}`);
  }
  assert.ok(!desktop.includes("safe center"), "desktop stage does not vertically re-center (the question must not jump when the feedback bar opens)");
  assert.ok(!/\.stage[^}]*justify-content\s*:\s*center/.test(desktop), "desktop stage has no vertical centering at all");
  assert.ok(!/\.options\.cols[^}]*(1fr 1fr)/.test(css.slice(0, css.indexOf("@media (min-width: 1024px)"))), "mobile keeps single-column rows");
});

test("desktop round 2: teach, me and the first-visit CTA use the desk layout only at >=1024px", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "src", "style.css"), "utf8");
  const cut = css.indexOf("@media (min-width: 1024px)");
  assert.ok(cut > 0, "style.css has a desktop block");
  const desktop = css.slice(cut);
  const mobile = css.slice(0, cut);
  // Teach tab: lexicon becomes two masonry columns on desktop only.
  assert.ok(desktop.includes(".lex { display: block; columns: 2"), "desktop block: lexicon in two columns");
  assert.ok(mobile.includes(".lex { display: flex; flex-direction: column"), "mobile keeps the flex lexicon stack");
  assert.ok(!mobile.includes("columns: 2"), "mobile has no column split");
  // Me tab: four stat cards in a row; laurels fill the wider column.
  assert.ok(desktop.includes(".grid2 { grid-template-columns: repeat(4"), "desktop block: stats in four columns");
  assert.ok(desktop.includes(".badges { grid-template-columns: repeat(auto-fill, minmax(150px"), "desktop block: laurels auto-fill");
  assert.ok(mobile.includes(".grid2 { display: grid; grid-template-columns: 1fr 1fr"), "mobile keeps 2x2 stats");
  // First-visit CTA: no full-width thumb button on desktop.
  assert.ok(desktop.includes(".view-learn > .l-start { width: auto"), "desktop block: CTA auto width");
  // The words directory gets the wide wrap on the static site too.
  const site = fs.readFileSync(path.join(__dirname, "..", "site.mjs"), "utf8");
  assert.ok(site.includes("@media (min-width:1024px){.wrap.wide{max-width:1000px}}"), "words directory wrap widens at >=1024px");
  assert.ok(site.includes("wide: true"), "words directory page opts into the wide wrap");
  // Negative control for the wide-wrap claim: word detail pages keep the reading width.
  const tele = site.slice(site.indexOf("function wordPage"), site.indexOf("function indexPage"));
  assert.ok(!tele.includes("wide: true"), "word detail pages keep the 720px reading width");
});
