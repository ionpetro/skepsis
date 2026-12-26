// The Study tab (private build only): how much Japanese you have studied, and your weak spots. App time comes
// from the study sessions Komorebi saves (each lesson, review or mistakes round, without long pauses);
// classes with Risa count by themselves once they end (from the calendar bookings in private-courses.ts).
// Everything stays on the phone.
import { ScrollView, View } from "react-native";

import { Card, Eyebrow, Icon, T } from "@/components/ui";
import { useApp } from "@/lib/store";
import { KE, type KStudyKinds } from "@/komorebi";
import { useTheme } from "@/theme";
import { WeakSpots } from "./weak-spots";

/** Published estimates of total study hours (not official JLPT figures; they include learning to read). */
const MILESTONES = [
  { label: "Survival Japanese (A1 / JLPT N5)", low: 325, high: 600 },
  { label: "Conversational (B1 / JLPT N3)", low: 950, high: 1700 },
];

const hm = (min: number) => {
  const m = Math.round(min);
  if (m < 60) return `${m} min`;
  return m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`;
};
const sum = (k: KStudyKinds) => k.lesson + k.review + k.class;
const short = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });

function Stat({ label, value }: { label: string; value: string }) {
  const c = useTheme();
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <T w="black" size={22} style={{ fontVariant: ["tabular-nums"] }}>{value}</T>
      <T w="bold" size={13} color={c.muted}>{label}</T>
    </View>
  );
}

export function KomorebiStudy() {
  const s = useApp();
  const c = useTheme();
  const today = KE.dayKey();
  const st = KE.studySummary(s.komorebi, today, 8);
  const colors: Record<keyof KStudyKinds, string> = { class: c.gold, lesson: c.brand, review: c.olive };
  const names: Record<keyof KStudyKinds, string> = { class: "Classes with Risa", lesson: "Lessons", review: "Review and mistakes" };
  const top = Math.max(60, ...st.weeks.map(sum));
  const recent = st.weeks.slice(-4).reduce((n, w) => n + sum(w), 0) / 4 / 60; // hours a week, last 4 weeks
  const hours = st.total / 60;
  const appSince = s.komorebi.sessions.filter((x) => x.mode !== "class").map((x) => KE.dayKey(new Date(x.start))).sort()[0];

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 16, paddingBottom: 120, gap: 18 }}>
      <Card style={{ gap: 14 }}>
        <Eyebrow>Japanese study time</Eyebrow>
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Stat label="Today" value={hm(st.today)} />
          <Stat label="This week" value={hm(st.week)} />
          <Stat label="All time" value={hm(st.total)} />
        </View>
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8, height: 120 }}>
          {st.weeks.map((w) => (
            <View key={w.week} style={{ flex: 1, alignItems: "center", gap: 4, height: "100%", justifyContent: "flex-end" }}>
              <View style={{ width: "100%", borderRadius: 6, overflow: "hidden", backgroundColor: c.surface2, height: "82%", justifyContent: "flex-end" }}>
                {(["review", "lesson", "class"] as const).map((k) => w[k] > 0 && (
                  <View key={k} style={{ height: `${(w[k] / top) * 100}%`, backgroundColor: colors[k] }} />
                ))}
              </View>
              <T w="bold" size={10} color={c.muted} numberOfLines={1}>{short(w.week)}</T>
            </View>
          ))}
        </View>
        <View style={{ gap: 6 }}>
          {(["class", "lesson", "review"] as const).map((k) => (
            <View key={k} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: colors[k] }} />
              <T w="semibold" size={14} style={{ flex: 1 }}>{names[k]}</T>
              <T w="bold" size={14} color={c.muted}>{hm(st.byKind[k])}</T>
            </View>
          ))}
        </View>
        <T w="semibold" size={12} color={c.muted}>
          {appSince ? `App time is counted from ${short(appSince)}. ` : "App time is counted from your next lesson. "}
          Weeks start on Monday. A pause counts for 3 minutes at most.
        </T>
      </Card>

      <WeakSpots />

      <Card style={{ gap: 12 }}>
        <Eyebrow>Toward conversation</Eyebrow>
        <T w="black" size={18}>{hours < 10 ? hours.toFixed(1) : Math.round(hours)} hours so far</T>
        {MILESTONES.map((m) => (
          <View key={m.label} style={{ gap: 4 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
              <T w="heavy" size={14} style={{ flex: 1 }}>{m.label}</T>
              <T w="bold" size={13} color={c.muted}>{m.low}–{m.high.toLocaleString()} h</T>
            </View>
            <View style={{ height: 8, borderRadius: 999, backgroundColor: c.surface2, overflow: "hidden" }}>
              <View style={{ width: `${Math.min(100, (hours / m.low) * 100)}%`, height: "100%", backgroundColor: c.brand }} />
            </View>
            <T w="semibold" size={12} color={c.muted}>
              {recent > 0
                ? `At your last 4 weeks' pace (${recent.toFixed(1)} h a week): about ${Math.ceil(Math.max(0, m.low - hours) / recent / 4.35)}–${Math.ceil(Math.max(0, m.high - hours) / recent / 4.35)} months to go.`
                : "Study a little this week to see how long the rest could take."}
            </T>
          </View>
        ))}
        <T w="semibold" size={12} color={c.muted}>
          The hours are published estimates, not official JLPT figures, and they include learning to read. Speaking first may take less.
        </T>
      </Card>

      <Card style={{ gap: 12 }}>
        <Eyebrow>Classes with Risa</Eyebrow>
        {[...st.classes].reverse().map((x, i) => (
          <View key={`${x.day}${i}`} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Icon name="person.2.fill" size={16} color={c.gold} />
            <T w="semibold" size={15} style={{ flex: 1 }}>{short(x.day)}</T>
            <T w="bold" size={14} color={c.muted}>{x.minutes} min</T>
          </View>
        ))}
        {!st.classes.length && <T w="semibold" size={14} color={c.muted}>No classes yet.</T>}
        <T w="semibold" size={12} color={c.muted}>Each class counts by itself once it ends, from your Preply bookings.</T>
      </Card>
    </ScrollView>
  );
}
