// Komorebi (Japanese) as a second course inside the Skepsis app.
// The course and its engine are Komorebi's own files, copied into ./vendor by
// `npm run komorebi:sync` (source of truth: the Komorebi repo, komorebi.tryskepsis.com).
// Progress lives in AppState.komorebi; XP and the streak are shared with Skepsis.

export type KPhrase = { ja: string; kana: string; romaji: string; meaning: string };
type KBase = { id: string; say: string; src: string; status: string; transfer?: boolean };
export type KWord = KBase & KPhrase & { kind: "word" | "character"; distractors: string[]; note?: string; example?: KPhrase };
export type KSentence = KBase & KPhrase & { kind: "sentence"; tiles: { ja: string; romaji: string }[] };
export type KGrammar = KBase & { kind: "grammar"; title: string; explanation: string; examples: KPhrase[] };
export type KCulture = KBase & { kind: "culture"; title: string; place: string; body: string; phrase?: KPhrase };
export type KScenario = KBase & { kind: "scenario"; title: string; scene: string; q: string };
/** Speaking practice: hear Risa's line (prompt), answer out loud from the English cue, then compare with the model answer. Shadow mode repeats the line. */
export type KSpeak = KBase & { kind: "speak"; mode: "answer" | "shadow"; title: string; prompt: KPhrase; cue?: string; answer?: KPhrase };
export type KItem = KWord | KSentence | KGrammar | KCulture | KScenario | KSpeak;

export type KLesson = { id: string; title: string; scene: string; group?: string; mission?: string; dialogue?: (KPhrase & { speaker: string })[]; items: KItem[] };
export type KUnit = { id: string; title: string; blurb: string; place: string; focus: string; lessons: KLesson[] };

type QBase = { itemId: string; kind: string; label: string; say: string; explain?: string; guess?: boolean; retrieval?: boolean; /** Help before saying a line alone (hear it, build it). Not graded. */ support?: boolean };
export type KChoiceQ = QBase & { type: "choice"; prompt: string; options: string[]; answer: string; ja?: string; kana?: string; romaji?: string; title?: string };
export type KTilesQ = QBase & { type: "tiles"; prompt: string; ja: string; kana: string; romaji: string; meaning: string; tiles: { ja: string; romaji: string; key: number }[]; answer: string[] };
export type KScenarioQ = QBase & { type: "scenario"; prompt: string; title: string; scene: string; options: { text: string; why: string }[]; answer: number };
export type KRomajiQ = QBase & { type: "romaji"; prompt: string; ja: string; answer: string; note: string };
export type KSpeakQ = QBase & { type: "speak"; mode: "answer" | "shadow"; title: string; prompt: string; risa: KPhrase; model: KPhrase; answer: "got" };
export type KTeach = { type: "teach"; itemId: string; kind: string };
export type KQuestion = KChoiceQ | KTilesQ | KScenarioQ | KRomajiQ | KSpeakQ;
export type KStep = KQuestion | KTeach;

export type KState = {
  done: Record<string, { at: string; perfect: boolean }>;
  sittings: Record<string, number>;
  items: Record<string, { box: number; due: string; right: number; wrong: number }>;
  mistakes: Record<string, number>;
  answered: number; correct: number;
  /** Every graded answer, oldest first, kept on the phone only (Komorebi caps it at LOG_MAX). */
  log: KLogEntry[];
  /** Every study sitting (start, end, finished or quit), for measuring study time. */
  sessions: KSession[];
  [k: string]: unknown;
};

/** One graded answer: what you picked, the right answer, and how long it took. */
export type KLogEntry = { at: string; id: string; lesson: string | null; type: string; mode: string; ok: boolean; picked: string; answer: string; ms: number };
/** Minutes of study, from KE.studySummary. Kinds: lessons, review (review and mistake rounds), live classes. */
export type KStudyKinds = { lesson: number; review: number; class: number };
export type KStudy = { today: number; week: number; total: number; byKind: KStudyKinds; weeks: (KStudyKinds & { week: string })[]; classes: { day: string; minutes: number }[]; since: string | null };
export type KSession = { start: string; end: string; mode: string; lesson: string | null; answered: number; right: number; finished: boolean; /** Time really spent, in ms, without long pauses. */ active?: number };
/** What you do not understand yet, from KE.weakSpots. */
export type KWeakSpots = {
  skills: { skill: string; right: number; wrong: number; total: number; accuracy: number }[];
  confusionKinds: { kind: string; count: number }[];
  confusions: { kind: string; picked: string; answer: string; count: number; items: string[] }[];
  missed: { id: string; skill: string; label: string; meaning: string; wrong: number; right: number; open: boolean }[];
  slow: { id: string; ms: number }[];
  logged: { answered: number; right: number; since: string | null };
};

export type KIndex = { units: KUnit[]; lessons: KLesson[]; items: Map<string, KItem>; lessonById: Map<string, KLesson>; unitById: Map<string, KUnit> };

type KEngine = {
  dayKey(d?: Date): string;
  freshState(): KState;
  repairState(raw: unknown): KState;
  indexCourse(units: KUnit[]): KIndex;
  lessonSittings(ix: KIndex, lessonId: string): string[][];
  buildLesson(ix: KIndex, s: KState, lessonId: string, seed: number, sitting: number): KStep[];
  buildReview(ix: KIndex, s: KState, today: string, seed: number, limit?: number): KQuestion[];
  dueItems(s: KState, today: string): string[];
  learn(s: KState, id: string, today: string): void;
  grade(s: KState, id: string, correct: boolean, today: string): void;
  acceptsRomaji(expected: string, typed: string): boolean;
  logAnswer(s: KState, e: Omit<KLogEntry, "at"> & { at?: string }): void;
  answerText(q: KQuestion): string;
  weakSpots(ix: KIndex, s: KState, opts?: { since?: string | null }): KWeakSpots;
  weakReport(ix: KIndex, s: KState, opts?: { since?: string | null }): string;
  /** Mistakes still to practise today: one answered right today rests until tomorrow. */
  openMistakes(ix: KIndex, s: KState, today?: string): string[];
  buildMistakes(ix: KIndex, s: KState, seed: number, limit?: number): KQuestion[];
  /** Is a built sentence right? Free Japanese word order counts. `keys`: the chosen tiles, in order. */
  buildOk(q: KTilesQ, keys: number[]): boolean;
  logSession(s: KState, x: KSession): void;
  studyMinutes(s: KState): Record<string, number>;
  logClass(s: KState, day: string, minutes?: number, hour?: number): void;
  removeClass(s: KState, day: string): boolean;
  studySummary(s: KState, today: string, weeks?: number): KStudy;
  norm(s: string): string;
  progress(ix: KIndex, s: KState): { done: number; total: number; percent: number; learned: number };
};

/* eslint-disable @typescript-eslint/no-require-imports */
const vendor = require("./vendor/index.js") as { Engine: KEngine; units: KUnit[] };
/* eslint-enable @typescript-eslint/no-require-imports */

export const KE = vendor.Engine;
export const KIX: KIndex = KE.indexCourse(vendor.units);

/** Where a lesson stands: sittings finished out of how many. */
export function lessonStatus(s: KState, lessonId: string) {
  const total = KE.lessonSittings(KIX, lessonId).length || 1;
  return { done: !!s.done[lessonId], sittings: Math.min(s.sittings[lessonId] || 0, total), total };
}

/** One class with Risa (or the exams, or the speaking lessons) and its lessons. `name` is like "Class 6 · Dec 22". */
export type KClass = { name: string; lessons: KLesson[] };

/** The part of the course the app shows: the lessons built from live classes (unit u13), one group per class.
 *  The other chapters stay in the data, so cards already learned there keep coming back in Review. */
export const CLASS_GROUPS: KClass[] = (() => {
  const out = new Map<string, KLesson[]>();
  for (const l of KIX.unitById.get("u13")?.lessons ?? []) {
    const name = l.group ?? "Lessons";
    out.set(name, [...(out.get(name) ?? []), l]);
  }
  return [...out].map(([name, lessons]) => ({ name, lessons }));
})();

/** The class you are working on: the one practised last, or the first unfinished one if that is done. */
export function currentClass(s: KState): KClass | null {
  const unfinished = (g: KClass) => g.lessons.some((l) => !s.done[l.id]);
  const holds = (g: KClass, id: string | null) => g.lessons.some((l) => l.id === id);
  const lastId = s.sessions.findLast((x) => x.mode === "lesson" && CLASS_GROUPS.some((g) => holds(g, x.lesson)))?.lesson ?? null;
  return CLASS_GROUPS.find((g) => holds(g, lastId) && unfinished(g)) ?? CLASS_GROUPS.find(unfinished) ?? null;
}

/** The first lesson not finished yet in the class you are working on. */
export function nextLesson(s: KState): KLesson | null {
  return currentClass(s)?.lessons.find((l) => !s.done[l.id]) ?? null;
}

/** The most cards in one review round. */
export const REVIEW_CARDS = 12;

/** How many cards to offer as a quick review after a lesson part: 0 when nothing is due, or when a review or
 *  mistakes round was already finished today. */
export function quickReview(s: KState, today = KE.dayKey()): number {
  const reviewed = s.sessions.some((x) => x.finished && (x.mode === "review" || x.mode === "mistakes") && KE.dayKey(new Date(x.start)) === today);
  return reviewed ? 0 : KE.buildReview(KIX, s, today, 1, REVIEW_CARDS).filter((q) => !q.support).length;
}

/** A lesson's title inside its class card, without repeating the class: "Class 6 culture · Takoyaki" is "Culture · Takoyaki". */
export function titleInClass(title: string): string {
  return title.replace(/^(?:Class \d+|Talk with Risa \d+|Exam)(?: (\w)(\w*))? · /, (_, a?: string, b?: string) => (a ? `${a.toUpperCase()}${b} · ` : ""));
}

/** The notebook's three lists. Characters count as vocabulary; full sentences are expressions. */
export type NotebookTab = "vocab" | "expressions" | "grammar";
export type NotebookItem = KWord | KSentence | KGrammar;
export type NotebookSection = { lesson: KLesson; unit: KUnit; items: NotebookItem[] };

const TAB_OF: Record<string, NotebookTab> = { word: "vocab", character: "vocab", sentence: "expressions", grammar: "grammar" };

/** True when the item matches a search: Japanese, kana, romaji (accents ignored) or English. */
// NFD then dropping marks folds ō to o; kana are decomposed the same way on both sides, so they still match.
const fold = (t: string) => KE.norm(t.normalize("NFD").replace(/\p{M}/gu, ""));

export function matchesSearch(it: NotebookItem, query: string): boolean {
  const q = fold(query);
  if (!q) return true;
  const fields = it.kind === "grammar"
    ? [it.title, it.explanation, ...it.examples.flatMap((e) => [e.ja, e.kana, e.romaji, e.meaning])]
    : [it.ja, it.kana, it.romaji, it.meaning];
  return fields.some((f) => fold(f).includes(q));
}

/**
 * What you have learned so far, lesson by lesson: every item of a finished lesson, plus the items
 * already taught in a lesson you have started. Tutor-class lessons (u13) come first, like the Learn tab.
 */
export function notebook(s: KState, tab: NotebookTab, query = ""): NotebookSection[] {
  const order = [...KIX.units.filter((u) => u.id === "u13"), ...KIX.units.filter((u) => u.id !== "u13")];
  const out: NotebookSection[] = [];
  for (const unit of order) {
    for (const lesson of unit.lessons) {
      const finished = !!s.done[lesson.id];
      const items = lesson.items.filter((it): it is NotebookItem =>
        TAB_OF[it.kind] === tab && (finished || it.id in s.items) && matchesSearch(it as NotebookItem, query));
      if (items.length) out.push({ lesson, unit, items });
    }
  }
  return out;
}
