// The private courses (Komorebi, Japanese; Logos, philosophy): fresh state, repair of saved state,
// and what a finished run changes. This is the ONLY module that imports the private engines for
// the app's shared code, and it is reached ONLY through the gate below, so a public build
// (the App Store) bundles none of it.
//
// THE GATE. Metro can only drop a `require` that sits behind an env check written inline in the
// same file, so every caller spells the check out in full:
//
//   const priv: typeof import("./private-courses") | null =
//     process.env.EXPO_PUBLIC_PRIVATE_COURSES === "1" ? require("./private-courses") : null;
//
// Never import this file (or "@/komorebi", "@/logos", "@/screens/komorebi", "@/screens/logos")
// with a plain top-level `import` from code the public build loads. `npm run check:public`
// exports the public bundle and fails if any private marker is in it.
import { KE, KIX, nextLesson } from "@/komorebi";
import { LE, LIX } from "@/logos";
import type { LBadge } from "@/logos";
import type { RunSummary } from "./progress";
import type { AppState } from "./store";

/** The private slice of a fresh app state. */
export function freshPrivate(): Pick<AppState, "komorebi" | "logos"> {
  return { komorebi: KE.freshState(), logos: LE.freshState() };
}

/** Ion's classes with Risa (start, minutes), copied from the Preply bookings in his calendar. Claude adds each
 *  new booking (and drops a cancelled one) when it adds the class's lessons. A class counts as study time once
 *  it has ended: syncClasses keeps the "class" study sessions equal to this list, so nobody logs them by hand. */
export const CLASSES: [string, number][] = [
  ["2026-11-17T02:00:00Z", 25], // trial
  ["2026-11-23T01:30:00Z", 50],
  ["2026-11-26T00:30:00Z", 50],
  ["2026-12-09T08:30:00Z", 50],
  ["2026-12-16T10:00:00Z", 50],
  ["2026-12-22T08:00:00Z", 50],
  ["2026-12-29T10:00:00Z", 50],
];

/** Make the class sessions match CLASSES that have ended by `now`. Safe to call often. */
export function syncClasses(k: AppState["komorebi"], now = Date.now()) {
  const want = CLASSES.filter(([start, min]) => Date.parse(start) + min * 60000 <= now)
    .map(([start, min]) => ({ start, end: new Date(Date.parse(start) + min * 60000).toISOString(), mode: "class", lesson: null, answered: 0, right: 0, finished: true }));
  const have = k.sessions.filter((x) => x.mode === "class");
  if (have.length === want.length && have.every((x, i) => x.start === want[i].start && x.end === want[i].end)) return;
  k.sessions = [...k.sessions.filter((x) => x.mode !== "class"), ...want].sort((x, y) => x.start.localeCompare(y.start));
}

/** Repair saved private progress (each engine whitelists what it understands). */
export function repairPrivate(saved: Partial<AppState>): Pick<AppState, "komorebi" | "logos"> {
  const komorebi = KE.repairState(saved.komorebi);
  syncClasses(komorebi);
  return { komorebi, logos: LE.normalizeState(saved.logos, LIX) };
}

/** Which course a run belongs to, for analytics. */
export function courseOf(mode: RunSummary["mode"]): "komorebi" | "logos" | null {
  if (mode.startsWith("komorebi")) return "komorebi";
  if (mode.startsWith("logos")) return "logos";
  return null;
}

export type PrivateRun = {
  xp: number; coins: number;
  /** Counts toward the "practice" quest. */
  practice: boolean;
  /** A flawless run counts toward the "perfect" quest (never for Logos: nothing there is scored). */
  perfectQuest: boolean;
  /** Logos's own badges earned by this run. */
  courseBadges: LBadge[];
};

/** Apply a finished private run to `s` (already a mutable copy). Null when the run is not a private one. */
export function applyRun(s: AppState, r: RunSummary, t: string, perfect: boolean): PrivateRun | null {
  if (r.mode === "komorebi" || r.mode === "komorebi-review") {
    // Same rewards as a Skepsis lesson/practice; Komorebi's own lesson record gets the progress.
    const review = r.mode === "komorebi-review";
    if (!review && r.nodeId) {
      const k = s.komorebi;
      if (!k.done[r.nodeId]) k.sittings[r.nodeId] = (k.sittings[r.nodeId] || 0) + 1;
      if (r.lessonDone) k.done[r.nodeId] = { perfect, at: t };
    }
    return { xp: (review ? 8 : 10) + (perfect ? 5 : 0) + (r.maxCombo >= 5 ? 2 : 0), coins: 5 + (perfect ? 5 : 0), practice: review, perfectQuest: true, courseBadges: [] };
  }
  if (r.mode === "logos" || r.mode === "logos-refresh" || r.mode === "logos-exam") {
    // Logos: finishing always pays the same, however the taps went. Nothing is scored.
    const L = s.logos;
    const kind = r.mode === "logos" ? "lesson" : r.mode === "logos-exam" ? "exam" : "refresh";
    if (kind === "refresh" && Object.values(L.done).some((d) => d.at < t)) L.comebacks += 1;
    if (r.nodeId) {
      const d = L.done[r.nodeId];
      L.done[r.nodeId] = d ? { at: d.at, last: t, n: d.n + 1 } : { at: t, last: t, n: 1 };
      if (kind === "exam" && r.scored > 0) {
        // An exam only counts answers right on the first try; it keeps the best, and cannot be failed.
        const old = (L.exams ??= {})[r.nodeId];
        L.exams[r.nodeId] = { best: Math.max(r.right, old ? old.best : 0), total: r.scored, last: r.right, at: t };
      }
    }
    return { xp: LE.XP[kind], coins: kind === "exam" ? 15 : 5, practice: kind === "refresh", perfectQuest: false, courseBadges: LE.awardBadges(L, t, LIX) };
  }
  return null;
}

/** Japanese study times, the same as the two daily events in Ion's Google Calendar (Athens time):
 *  a new lesson in the morning, and a short review before bed (sleep helps new words stick). */
export const STUDY_TIMES = [
  { kind: "lesson", hour: 9, minute: 0 },
  { kind: "review", hour: 22, minute: 0 },
] as const;
export type StudyKind = (typeof STUDY_TIMES)[number]["kind"];

/** The reminder times while Japanese is picked, or null to keep the app's one daily reminder. */
export function reminderPlan(s: AppState): typeof STUDY_TIMES | null {
  return s.course === "komorebi" ? STUDY_TIMES : null;
}

/** Whether today's sitting of that kind is already done (then today's reminder is skipped). */
export function studiedToday(s: AppState, kind: StudyKind): boolean {
  const today = KE.dayKey();
  return s.komorebi.sessions.some((x) => KE.dayKey(new Date(x.start)) === today && x.mode !== "class" && (kind === "review" ? x.mode === "review" || x.mode === "mistakes" : x.mode === "lesson"));
}

/** A Japanese reminder for a morning lesson or an evening review, built from real progress (cards due,
 *  the latest mix-up, the next lesson), romaji only. Null for the other courses, which keep their own lines. */
export function reminderLine(s: AppState, day: number, streak: number, kind: StudyKind = "lesson"): { title: string; body: string } | null {
  if (s.course !== "komorebi") return null;
  const k = s.komorebi;
  if (kind === "review") {
    const due = KE.dueItems(k, KE.dayKey()).filter((id) => KIX.items.has(id)).length;
    const mix = KE.weakSpots(KIX, k).confusions[0];
    const lines = [
      due > 0 ? `${due} Japanese cards are waiting. Five minutes before bed helps them stick.` : "Five minutes of review before bed helps today's words stick.",
      mix ? `You keep mixing up "${mix.picked}" and "${mix.answer}". One quick round of your mistakes before bed?` : "One short round of your mistakes, then sleep on it.",
      "Oyasuminasai soon! First, five minutes of review.",
    ];
    return { title: "Review before bed", body: lines[day % lines.length] };
  }
  const next = nextLesson(k);
  const lines = [
    next ? `Next up: ${next.title}. About fifteen minutes.` : "Every lesson done! A review round keeps it all fresh.",
    streak > 1 ? `${streak} days in a row. Ganbatte! (keep going)` : "Ganbatte! (go for it) One lesson keeps your Japanese warm.",
    "Ohayō gozaimasu! Say it out loud first: Watashi wa Ion desu. Then one new lesson.",
    "Risa will ask what you did this week. Practise saying it with -mashita.",
  ];
  return { title: "Japanese lesson", body: lines[day % lines.length] };
}
