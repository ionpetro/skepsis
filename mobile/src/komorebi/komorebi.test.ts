import { beforeEach, describe, expect, it } from "@jest/globals";

import { finishRun } from "@/lib/progress";
import { reminderLine, reminderTime, repairPrivate, studiedToday, syncClasses } from "@/lib/private-courses";
import { getState, resetAll } from "@/lib/store";
import { KOMOREBI_IMAGES } from "./images";
import { CLASS_GROUPS, currentClass, KE, KIX, lessonStatus, matchesSearch, nextLesson, notebook, quickReview, titleInClass, type KWord } from "./index";

beforeEach(() => resetAll());

const SHOWN = new Set(["teach", "choice", "tiles", "romaji", "scenario", "speak"]);

describe("Komorebi course inside the app", () => {
  it("shows pictures only on teaching cards that exist, and in every class from class 6 on", () => {
    for (const id of Object.keys(KOMOREBI_IMAGES)) expect(["word", "character", "sentence", "grammar", "culture"]).toContain(KIX.items.get(id)?.kind);
    // Item ids are "u13-<lesson>-<card>". Classes 6 and 7 were first published without a single picture.
    const lessonsWithPictures = new Set(Object.keys(KOMOREBI_IMAGES).map((id) => id.replace(/^(u\d+)-(\d+)-\d+$/, "$1l$2")));
    const classes = new Map<string, boolean>();
    for (const l of KIX.unitById.get("u13")!.lessons) {
      const n = Number(/^Class (\d+)/.exec(l.group ?? "")?.[1] ?? 0);
      if (n >= 6) classes.set(l.group!, classes.get(l.group!) || lessonsWithPictures.has(l.id));
    }
    expect(classes.size).toBeGreaterThanOrEqual(2);
    for (const [group, hasPicture] of classes) expect([group, hasPicture]).toEqual([group, true]);
  });

  it("loads all chapters, including Lessons from tutor classes", () => {
    expect(KIX.units.length).toBeGreaterThanOrEqual(13);
    expect(KIX.unitById.get("u13")?.title).toBe("Lessons");
    expect(nextLesson(getState().komorebi)?.id).toBe("u13l1");
  });

  it("builds only step types the app can show, for every sitting of every lesson", () => {
    const k = getState().komorebi;
    for (const l of KIX.lessons) {
      const sittings = KE.lessonSittings(KIX, l.id);
      expect(sittings.length).toBeGreaterThan(0);
      sittings.forEach((_, j) => {
        const steps = KE.buildLesson(KIX, k, l.id, 7, j);
        expect(steps.length).toBeGreaterThan(2);
        for (const st of steps) expect(SHOWN.has(st.type)).toBe(true);
      });
    }
  });

  it("marks a lesson done after its last part, and shares XP with Skepsis", () => {
    const total = lessonStatus(getState().komorebi, "u13l1").total;
    const run = { mode: "komorebi" as const, nodeId: "u13l1", unitId: "u13", scored: 5, right: 5, misses: 0, maxCombo: 5, seconds: 60, origins: 0 };
    for (let j = 0; j < total; j++) finishRun({ ...run, lessonDone: j + 1 >= total });
    const s = getState();
    expect(s.komorebi.done.u13l1).toBeTruthy();
    expect(s.done.u13l1).toBeUndefined();
    expect(s.xp).toBeGreaterThan(0);
    expect(s.streak).toBe(1);
  });

  it("survives a saved state from before Komorebi existed", () => {
    const k = KE.repairState(undefined);
    expect(k.done).toEqual({});
  });

  it("counts classes with Risa once they have ended, with no buttons", () => {
    const k = KE.freshState();
    const before = Date.parse("2026-12-22T08:30:00Z"), after = Date.parse("2026-12-22T09:00:00Z");
    syncClasses(k, before);
    expect(k.sessions.filter((x) => x.mode === "class")).toHaveLength(5);
    expect(KE.studySummary(k, "2026-12-21").byKind.class).toBe(225);
    syncClasses(k, after);
    syncClasses(k, after);
    expect(k.sessions.filter((x) => x.mode === "class")).toHaveLength(6);
    syncClasses(k, before); // a class that has not happened yet (or was dropped from the list) does not count
    expect(k.sessions.filter((x) => x.mode === "class")).toHaveLength(5);
    expect(repairPrivate({}).komorebi.sessions.every((x) => x.mode === "class")).toBe(true);
  });

  it("reminds in Japanese terms only while Komorebi is picked", () => {
    const s = getState();
    expect(reminderLine({ ...s, course: "skepsis" }, 1, 3)).toBeNull();
    const k = { ...s, course: "komorebi" as const };
    const bodies = Array.from({ length: 4 }, (_, d) => reminderLine(k, d, 3)!.body);
    expect(new Set(bodies).size).toBe(4);
    expect(bodies.join(" ")).toContain("3 days in a row");
    expect(bodies.join(" ")).not.toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/); // romaji only
  });

  it("reminds once a day at 9:00 for Japanese, skipped once anything was practised", () => {
    const s = getState();
    expect(reminderTime({ ...s, course: "skepsis" })).toBeNull();
    for (const mode of ["lesson", "mistakes"]) {
      const k = { ...s, course: "komorebi" as const, komorebi: KE.freshState() };
      expect(reminderTime(k)).toEqual({ hour: 9, minute: 0 });
      const now = new Date().toISOString();
      KE.logSession(k.komorebi, { start: now, end: now, mode: "class", lesson: null, answered: 0, right: 0, finished: true });
      expect(studiedToday(k)).toBe(false); // a class is not practice in the app
      KE.logSession(k.komorebi, { start: now, end: now, mode, lesson: null, answered: 5, right: 4, finished: true });
      expect(studiedToday(k)).toBe(true);
    }
  });

  it("offers a quick review of at most 12 due cards after a lesson, once a day", () => {
    const k = KE.freshState(), today = KE.dayKey();
    expect(quickReview(k)).toBe(0);
    const ids = KIX.lessonById.get("u13l1")!.items.map((x) => x.id).concat(KIX.lessonById.get("u13l2")!.items.map((x) => x.id));
    for (const id of ids.slice(0, 3)) k.items[id] = { box: 1, due: "2026-01-01", right: 1, wrong: 0 };
    expect(quickReview(k)).toBe(3);
    for (const id of ids) k.items[id] = { box: 1, due: "2026-01-01", right: 1, wrong: 0 };
    expect(quickReview(k)).toBe(12);
    const now = new Date().toISOString(), x = { start: now, end: now, lesson: null, answered: 5, right: 4 };
    KE.logSession(k, { ...x, mode: "review", finished: false });
    expect(quickReview(k, today)).toBe(12); // left halfway: offer it again
    KE.logSession(k, { ...x, mode: "review", finished: true });
    expect(quickReview(k, today)).toBe(0);
  });

  it("keeps the answer log across a restart and turns it into weak spots", () => {
    const k = KE.freshState();
    k.items["u13-1-1"] = { box: 1, due: "2026-12-22", right: 1, wrong: 2 };
    k.mistakes["u13-1-1"] = 2;
    KE.logAnswer(k, { id: "u13-1-1", lesson: "u13l1", type: "choice", mode: "lesson", ok: false, picked: "家族に (kazoku ni)", answer: "家族と (kazoku to)", ms: 3000 });
    const back = KE.repairState(JSON.parse(JSON.stringify(k)));
    expect(back.log).toHaveLength(1);
    const w = KE.weakSpots(KIX, back);
    expect(w.confusions[0]).toMatchObject({ kind: "particles", picked: "ni", answer: "to" });
    expect(KE.buildMistakes(KIX, back, 1).map((q) => q.itemId)).toEqual(["u13-1-1"]);
    expect(KE.weakReport(KIX, back)).toContain("instead of");
  });
});

describe("notebook (what you have learned so far)", () => {
  const ids = (secs: ReturnType<typeof notebook>) => secs.flatMap((x) => x.items.map((it) => it.id));

  it("is empty before any lesson", () => {
    const k = getState().komorebi;
    for (const tab of ["vocab", "expressions", "grammar"] as const) expect(notebook(k, tab)).toEqual([]);
  });

  it("lists every word, sentence and grammar point of a finished lesson, in the right tab", () => {
    const k = getState().komorebi;
    k.done.u1l1 = { at: "2026-12-01", perfect: true };
    const lesson = KIX.lessonById.get("u1l1")!;
    const want = (kinds: string[]) => lesson.items.filter((it) => kinds.includes(it.kind)).map((it) => it.id);
    expect(ids(notebook(k, "vocab"))).toEqual(want(["word", "character"]));
    expect(ids(notebook(k, "expressions"))).toEqual(want(["sentence"]));
    expect(ids(notebook(k, "grammar"))).toEqual(want(["grammar"]));
    expect(ids(notebook(k, "vocab")).length).toBeGreaterThan(0);
  });

  it("includes items already taught in a lesson you have started, but not the rest of it", () => {
    const k = getState().komorebi;
    const word = KIX.lessonById.get("u1l2")!.items.find((it) => it.kind === "word")!;
    KE.learn(k, word.id, KE.dayKey());
    expect(ids(notebook(k, "vocab"))).toEqual([word.id]);
  });

  it("searches romaji without accents, English and Japanese", () => {
    const k = getState().komorebi;
    for (const l of KIX.lessons) k.done[l.id] = { at: "2026-12-01", perfect: true };
    const all = notebook(k, "vocab").flatMap((x) => x.items);
    const w = all.find((it) => it.kind !== "grammar" && /ō/.test(it.romaji))! as KWord;
    expect(matchesSearch(w, w.romaji.replace(/ō/g, "o"))).toBe(true);
    expect(matchesSearch(w, w.meaning.slice(0, 4))).toBe(true);
    expect(matchesSearch(w, w.ja)).toBe(true);
    expect(matchesSearch(w, "zzzqqq")).toBe(false);
  });

  it("shows one card per class, holding every lesson of the Lessons unit once", () => {
    const u = KIX.unitById.get("u13")!;
    expect(CLASS_GROUPS.flatMap((g) => g.lessons)).toEqual(u.lessons);
    expect(CLASS_GROUPS.map((g) => g.name)).toEqual([...new Set(u.lessons.map((l) => l.group))]);
  });

  it("continues the class practised last, then the first unfinished one", () => {
    const k = getState().komorebi;
    const [first, second, third] = CLASS_GROUPS;
    const at = new Date().toISOString();
    const practise = (lesson: string) => KE.logSession(k, { start: at, end: at, mode: "lesson", lesson, answered: 0, right: 0, finished: true });
    expect(currentClass(k)).toBe(first);
    practise(third.lessons[0].id);
    practise("u1l1"); // a chapter the app does not show changes nothing
    expect(currentClass(k)).toBe(third);
    k.done[third.lessons[0].id] = { at: "2026-12-26", perfect: false };
    expect(nextLesson(k)).toBe(third.lessons[1]);
    for (const l of [...first.lessons, ...third.lessons]) k.done[l.id] = { at: "2026-12-26", perfect: false };
    expect(currentClass(k)).toBe(second);
    for (const l of CLASS_GROUPS.flatMap((g) => g.lessons)) k.done[l.id] = { at: "2026-12-26", perfect: false };
    expect(nextLesson(k)).toBe(null);
  });

  it("shortens lesson titles inside a class card", () => {
    expect(titleInClass("Class 6 · Where is the restroom?")).toBe("Where is the restroom?");
    expect(titleInClass("Class 6 culture · Takoyaki")).toBe("Culture · Takoyaki");
    expect(titleInClass("Talk with Risa 1 · Who you are")).toBe("Who you are");
    expect(titleInClass("Exam · Level 1: Warm-up")).toBe("Level 1: Warm-up");
    for (const l of CLASS_GROUPS.flatMap((g) => g.lessons)) expect(titleInClass(l.title)).not.toMatch(/^(Class \d+|Talk with|Exam)( | ·)/);
  });
});
