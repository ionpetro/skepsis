// The Learn tab when the Komorebi (Japanese) course is picked: continue, review, practise mistakes, and one
// card per class with Risa. The course's other chapters are not shown here (they are on the website).
// What you get wrong, in numbers, is on the Study tab.
import { useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";

import { Btn, Card, Eyebrow, Icon, T } from "@/components/ui";
import { haptic } from "@/lib/feedback";
import { useApp } from "@/lib/store";
import { CLASS_GROUPS, currentClass, KE, KIX, lessonStatus, nextLesson, titleInClass, type KClass, type KLesson } from "@/komorebi";
import { useTheme } from "@/theme";

const startLesson = (id: string) => router.push({ pathname: "/komorebi", params: { lesson: id } });

/** A set with `id` added, or removed if it was there. */
const flip = (o: Set<string>, id: string) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; };

function LessonRow({ l, title }: { l: KLesson; title: string }) {
  const s = useApp();
  const c = useTheme();
  const st = lessonStatus(s.komorebi, l.id);
  return (
    <Pressable onPress={() => { haptic.tap(); startLesson(l.id); }} accessibilityRole="button" accessibilityLabel={l.title}
      style={({ pressed }) => ({
        flexDirection: "row", alignItems: "center", gap: 10, padding: 12, borderRadius: 12, borderCurve: "continuous",
        borderWidth: 2, borderColor: c.line, backgroundColor: c.surface, opacity: pressed ? 0.8 : 1,
      })}>
      <Icon name={st.done ? "checkmark.circle.fill" : st.sittings ? "circle.lefthalf.filled" : "circle"} size={22} color={st.done ? c.olive : c.brand} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <T w="black" size={15}>{title}</T>
        <T w="bold" size={12} color={c.muted} numberOfLines={2}>{st.done ? "Done · tap to revisit" : st.sittings ? `Part ${st.sittings + 1} of ${st.total} next` : l.scene}</T>
      </View>
      <Icon name="chevron.right" size={14} color={c.muted} />
    </Pressable>
  );
}

/** One class as a card that folds its lessons in and out. The exams and the speaking lessons get one too. */
function ClassCard({ g, open, onToggle }: { g: KClass; open: boolean; onToggle: () => void }) {
  const s = useApp();
  const c = useTheme();
  const finished = g.lessons.filter((l) => s.komorebi.done[l.id]).length;
  const [title, date] = g.name.split(" · ");
  const number = title.match(/^Class (\d+)$/)?.[1];
  const exams = title === "Exams";
  return (
    <Card style={{ gap: 12 }}>
      <Pressable onPress={() => { haptic.tap(); onToggle(); }} accessibilityRole="button" accessibilityState={{ expanded: open }}
        accessibilityLabel={`${title}, ${finished} of ${g.lessons.length} lessons done`} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: finished === g.lessons.length ? c.gold : c.brand }}>
          {number ? <T w="black" size={16} color="#ffffff">{number}</T> : <Icon name={exams ? "pencil" : "person.2.fill"} size={18} color="#ffffff" />}
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Eyebrow>{date ?? (exams ? "Revision" : "Speaking practice")}</Eyebrow>
          <T w="black" size={18}>{title}</T>
          <T w="bold" size={13} color={c.muted}>{finished}/{g.lessons.length} lessons</T>
        </View>
        <Icon name={open ? "chevron.up" : "chevron.down"} size={16} color={c.muted} />
      </Pressable>
      {open && (
        <View style={{ gap: 8 }}>
          {g.lessons.map((l, i) => <LessonRow key={l.id} l={l} title={`${i + 1}. ${titleInClass(l.title)}`} />)}
        </View>
      )}
    </Card>
  );
}

export function KomorebiLearn() {
  const s = useApp();
  const c = useTheme();
  const k = s.komorebi;
  const lessons = CLASS_GROUPS.flatMap((g) => g.lessons);
  const done = lessons.filter((l) => k.done[l.id]).length;
  const next = nextLesson(k);
  const due = KE.dueItems(k, KE.dayKey()).filter((id) => KIX.items.has(id)).length;
  const mistakes = KE.openMistakes(KIX, k).length;
  const resting = !mistakes && Object.keys(k.mistakes).some((id) => KIX.items.has(id)); // all right today, back tomorrow
  // Only the class you are working on starts open.
  const [open, setOpen] = useState<Set<string>>(() => new Set([currentClass(k)?.name ?? ""]));

  return (
    <View style={{ gap: 18 }}>
      <Card style={{ gap: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 10 }}>
          <T style={{ fontFamily: "Hiragino Sans", fontWeight: "700", fontSize: 26 }}>木漏れ日</T>
          <T w="heavy" size={15} color={c.muted}>komorebi · Japanese</T>
        </View>
        <T w="bold" size={14} color={c.muted}>{done}/{lessons.length} lessons · {KE.progress(KIX, k).learned} phrases learned. XP and your streak are shared with Skepsis.</T>
        <View style={{ height: 10, borderRadius: 999, backgroundColor: c.surface2, overflow: "hidden" }}>
          <View style={{ width: `${(done / lessons.length) * 100}%`, height: "100%", backgroundColor: c.olive }} />
        </View>
        {next && <Btn label={`${done || Object.keys(k.sittings).length ? "Continue" : "Start"} · ${next.title}`} onPress={() => startLesson(next.id)} />}
        <Btn label={due ? `Review · ${due} due` : "Review · nothing due"} tone="ghost" small disabled={!due} onPress={() => router.push({ pathname: "/komorebi", params: { review: "1" } })} />
        <Btn label={mistakes ? `Practise my mistakes · ${mistakes}` : resting ? "Mistakes · done for today" : "Practise my mistakes · none open"} tone="ghost" small disabled={!mistakes} onPress={() => router.push({ pathname: "/komorebi", params: { mistakes: "1" } })} />
      </Card>
      {CLASS_GROUPS.map((g) => <ClassCard key={g.name} g={g} open={open.has(g.name)} onToggle={() => setOpen((o) => flip(o, g.name))} />)}
      <T w="semibold" size={13} color={c.muted} style={{ textAlign: "center" }}>
        Komorebi is free and open source (MIT), also at komorebi.tryskepsis.com. Audio uses your phone’s Japanese voice.
      </T>
    </View>
  );
}
