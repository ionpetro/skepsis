// The Study tab (private build only): how much Japanese you have studied. App time comes from the
// study sessions Komorebi saves (each lesson, review or mistakes round, capped at 60 min a sitting);
// classes with Risa are logged here by hand. Everything stays on the phone.
import { Alert, ScrollView, View } from "react-native";

import { Btn, Card, Eyebrow, Icon, T } from "@/components/ui";
import { haptic } from "@/lib/feedback";
import { update, useApp } from "@/lib/store";
import { KE, type KStudyKinds } from "@/komorebi";
import { useTheme } from "@/theme";

/** Published estimates of total study hours (not official JLPT figures; they include learning to read). */
const MILESTONES = [
  { label: "Survival Japanese (A1 / JLPT N5)", low: 325, high: 600 },
  { label: "Conversational (B1 / JLPT N3)", low: 950, high: 1700 },
];
const CLASS_MINUTES = 50;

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

  const logClass = () => {
    haptic.tap();
    update((x) => KE.logClass(x.komorebi, today, CLASS_MINUTES, Math.max(0, new Date().getHours() - 1)));
  };
  const remove = (day: string) => Alert.alert("Remove this class?", `The class on ${short(day)} will no longer count.`, [
    { text: "Keep", style: "cancel" },
    { text: "Remove", style: "destructive", onPress: () => update((x) => { KE.removeClass(x.komorebi, day); }) },
  ]);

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
          Weeks start on Monday. A sitting counts at most 60 minutes.
        </T>
      </Card>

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
        <Btn label={`Log today's class · ${CLASS_MINUTES} min`} icon="plus" onPress={logClass} />
        {[...st.classes].reverse().map((x, i) => (
          <View key={`${x.day}${i}`} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Icon name="person.2.fill" size={16} color={c.gold} />
            <T w="semibold" size={15} style={{ flex: 1 }}>{short(x.day)}</T>
            <T w="bold" size={14} color={c.muted}>{x.minutes} min</T>
            <Btn label="Remove" tone="ghost" small block={false} onPress={() => remove(x.day)} />
          </View>
        ))}
        {!st.classes.length && <T w="semibold" size={14} color={c.muted}>No classes logged yet.</T>}
      </Card>
    </ScrollView>
  );
}
