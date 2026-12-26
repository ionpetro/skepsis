// The Learn tab when the Komorebi (Japanese) course is picked: continue, review, and the chapters.
// All chapters are open from the start, like the website. "Lessons" (practice from live tutor
// classes) is shown first, with its lessons in one fold-out row per class.
import { useState } from "react";
import { Linking, Pressable, Share, View } from "react-native";
import { router } from "expo-router";

import { Btn, Card, Eyebrow, Icon, T } from "@/components/ui";
import { haptic } from "@/lib/feedback";
import { update, useApp } from "@/lib/store";
import { currentGroup, KE, KIX, lessonGroups, lessonStatus, nextLesson, type KLesson, type KUnit } from "@/komorebi";
import { DAILY, pickFor, type Listen } from "@/komorebi/listening";
import { useTheme } from "@/theme";

/** What you get wrong, from every card's right/wrong counts and the answer log (kept on the phone). */
function WeakSpots() {
  const s = useApp();
  const c = useTheme();
  const k = s.komorebi;
  const [all, setAll] = useState(false);
  const w = KE.weakSpots(KIX, k);
  const open = Object.keys(k.mistakes).filter((id) => KIX.items.has(id)).length;
  const skills = w.skills.filter((x) => x.total >= 5).slice(0, all ? 99 : 3);
  const mixups = w.confusions.slice(0, all ? 10 : 3);
  const missed = w.missed.slice(0, all ? 12 : 0);
  if (!w.skills.length) return null;
  const share = () => { haptic.tap(); Share.share({ message: KE.weakReport(KIX, k) }); };
  return (
    <Card style={{ gap: 12 }}>
      <Eyebrow>Your weak spots</Eyebrow>
      <T w="black" size={18}>What to practise next</T>
      {skills.map((x) => (
        <View key={x.skill} style={{ gap: 4 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <T w="heavy" size={14}>{x.skill}</T>
            <T w="bold" size={13} color={c.muted}>{x.accuracy}% · {x.right} of {x.total}</T>
          </View>
          <View style={{ height: 8, borderRadius: 999, backgroundColor: c.surface2, overflow: "hidden" }}>
            <View style={{ width: `${x.accuracy}%`, height: "100%", backgroundColor: x.accuracy < 70 ? c.clay : x.accuracy < 85 ? c.gold : c.olive }} />
          </View>
        </View>
      ))}
      <T w="heavy" size={14} style={{ marginTop: 4 }}>What you mix up</T>
      {mixups.length ? mixups.map((m) => (
        <T key={`${m.kind}${m.picked}${m.answer}`} w="semibold" size={14}>
          <T w="bold" size={12} color={c.muted}>{m.kind.toUpperCase()}  </T>you said <T w="black" size={14} color={c.clay}>{m.picked}</T> instead of <T w="black" size={14} color={c.olive}>{m.answer}</T>{m.count > 1 ? ` · ${m.count}×` : ""}
        </T>
      )) : <T w="semibold" size={13} color={c.muted}>Nothing yet. From now on every answer is saved on this phone, so mix-ups like ni vs de show up here.</T>}
      {missed.length > 0 && <T w="heavy" size={14} style={{ marginTop: 4 }}>Cards you miss most</T>}
      {missed.map((m) => (
        <T key={m.id} w="semibold" size={13}>{m.label}{m.meaning ? ` = ${m.meaning}` : ""} <T w="bold" size={12} color={c.muted}>· wrong {m.wrong}×, right {m.right}×</T></T>
      ))}
      <Btn label={open ? `Practise my mistakes · ${open}` : "Practise my mistakes · none open"} disabled={!open} icon="arrow.counterclockwise" onPress={() => router.push({ pathname: "/komorebi", params: { mistakes: "1" } })} />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Btn label={all ? "Show less" : "Show everything"} tone="ghost" small block={false} style={{ flex: 1 }} onPress={() => { haptic.tap(); setAll(!all); }} />
        <Btn label="Share report" icon="square.and.arrow.up" tone="ghost" small block={false} style={{ flex: 1 }} onPress={share} />
      </View>
    </Card>
  );
}

const startLesson = (id: string) => router.push({ pathname: "/komorebi", params: { lesson: id } });
const LESSONS_UNIT = "u13";
const ORDER: KUnit[] = [...KIX.units.filter((u) => u.id === LESSONS_UNIT), ...KIX.units.filter((u) => u.id !== LESSONS_UNIT)];

/** Today's listening: the daily podcast plus one video matched to a class topic. "Done" logs it as study time. */
function ListenToday() {
  const s = useApp();
  const c = useTheme();
  const today = KE.dayKey();
  const items = [DAILY, pickFor(today)];
  const done = (l: Listen) => s.komorebi.sessions.some((x) => x.mode === "listen" && x.lesson === l.url && KE.dayKey(new Date(x.start)) === today);
  const finish = (l: Listen) => {
    haptic.tap();
    const end = new Date(), start = new Date(end.getTime() - l.minutes * 6e4);
    update((x) => KE.logSession(x.komorebi, { start: start.toISOString(), end: end.toISOString(), mode: "listen", lesson: l.url, answered: 0, right: 0, finished: true }));
  };
  return (
    <Card style={{ gap: 12 }}>
      <Eyebrow>Listen today</Eyebrow>
      <T w="bold" size={14} color={c.muted}>Don’t translate in your head. Picture it and get the gist: half is the right level.</T>
      {items.map((l) => (
        <View key={l.url} style={{ gap: 6 }}>
          <T w="heavy" size={15}>{l.title}</T>
          <T w="semibold" size={13} color={c.muted}>{l.fits} · {l.minutes} min</T>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Btn small block={false} label="Open" onPress={() => { haptic.tap(); Linking.openURL(l.url); }} />
            <Btn small block={false} tone="ghost" label={done(l) ? "Listened ✓" : "Done"} disabled={done(l)} onPress={() => finish(l)} />
          </View>
        </View>
      ))}
    </Card>
  );
}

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

/** One class (or exam set): a heading that folds its lessons in and out. */
function ClassGroup({ name, lessons, open, onToggle }: { name: string; lessons: KLesson[]; open: boolean; onToggle: () => void }) {
  const s = useApp();
  const c = useTheme();
  const finished = lessons.filter((l) => s.komorebi.done[l.id]).length;
  return (
    <View style={{ gap: 8 }}>
      <Pressable onPress={() => { haptic.tap(); onToggle(); }} accessibilityRole="button" accessibilityState={{ expanded: open }}
        accessibilityLabel={`${name}, ${finished} of ${lessons.length} lessons done`}
        style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44, opacity: pressed ? 0.6 : 1 })}>
        <T w="black" size={15} style={{ flex: 1 }}>{name}</T>
        <T w="bold" size={13} color={finished === lessons.length ? c.olive : c.muted}>{finished}/{lessons.length}</T>
        <Icon name={open ? "chevron.up" : "chevron.down"} size={14} color={c.muted} />
      </Pressable>
      {open && lessons.map((l) => <LessonRow key={l.id} l={l} title={l.title} />)}
    </View>
  );
}

function Chapter({ u, n, open, onToggle }: { u: KUnit; n: string; open: boolean; onToggle: () => void }) {
  const s = useApp();
  const c = useTheme();
  const k = s.komorebi;
  const finished = u.lessons.filter((l) => k.done[l.id]).length;
  const tutor = u.id === LESSONS_UNIT;
  // Only the class you are working on starts open.
  const [openGroups, setOpenGroups] = useState<Set<string>>(() => new Set([currentGroup(k, u) ?? ""]));
  return (
    <Card style={{ gap: 12, borderWidth: tutor ? 2 : 1, borderColor: tutor ? c.gold : c.line, backgroundColor: tutor ? c.goldSoft : c.surface }}>
      <Pressable onPress={() => { haptic.tap(); onToggle(); }} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={u.title}
        style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: finished === u.lessons.length ? c.gold : tutor ? c.gold : c.brand }}>
          {tutor ? <Icon name="person.2.fill" size={18} color="#ffffff" /> : <T w="black" size={16} color="#ffffff">{n}</T>}
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Eyebrow>{u.place}</Eyebrow>
          <T w="black" size={18}>{u.title}</T>
          <T w="bold" size={13} color={c.muted}>{finished}/{u.lessons.length} lessons</T>
        </View>
        <Icon name={open ? "chevron.up" : "chevron.down"} size={16} color={c.muted} />
      </Pressable>
      {open && (
        <View style={{ gap: 8 }}>
          <T w="semibold" size={14} color={c.muted}>{u.blurb}</T>
          {lessonGroups(u).map(({ name, lessons }) => name
            ? <ClassGroup key={name} name={name} lessons={lessons} open={openGroups.has(name)} onToggle={() => setOpenGroups((o) => flip(o, name))} />
            : lessons.map((l) => <LessonRow key={l.id} l={l} title={`${u.lessons.indexOf(l) + 1}. ${l.title}`} />))}
        </View>
      )}
    </Card>
  );
}

export function KomorebiLearn() {
  const s = useApp();
  const c = useTheme();
  const k = s.komorebi;
  const p = KE.progress(KIX, k);
  const next = nextLesson(k);
  const due = KE.dueItems(k, KE.dayKey()).filter((id) => KIX.items.has(id)).length;
  const nextUnit = next?.id.split("l")[0];
  const [open, setOpen] = useState<Set<string>>(() => new Set([LESSONS_UNIT, ...(nextUnit ? [nextUnit] : [])]));
  const toggle = (id: string) => setOpen((o) => flip(o, id));

  return (
    <View style={{ gap: 18 }}>
      <Card style={{ gap: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 10 }}>
          <T style={{ fontFamily: "Hiragino Sans", fontWeight: "700", fontSize: 26 }}>木漏れ日</T>
          <T w="heavy" size={15} color={c.muted}>komorebi · Japanese</T>
        </View>
        <T w="bold" size={14} color={c.muted}>{p.done}/{p.total} lessons · {p.learned} phrases learned. XP and your streak are shared with Skepsis.</T>
        <View style={{ height: 10, borderRadius: 999, backgroundColor: c.surface2, overflow: "hidden" }}>
          <View style={{ width: `${p.percent}%`, height: "100%", backgroundColor: c.olive }} />
        </View>
        {next && <Btn label={`${p.done || Object.keys(k.sittings).length ? "Continue" : "Start"} · ${next.title}`} onPress={() => startLesson(next.id)} />}
        <Btn label={due ? `Review · ${due} due` : "Review · nothing due"} tone="ghost" small disabled={!due} onPress={() => router.push({ pathname: "/komorebi", params: { review: "1" } })} />
      </Card>
      <ListenToday />
      <WeakSpots />
      {ORDER.map((u) => <Chapter key={u.id} u={u} n={u.id.slice(1)} open={open.has(u.id)} onToggle={() => toggle(u.id)} />)}
      <T w="semibold" size={13} color={c.muted} style={{ textAlign: "center" }}>
        Komorebi is free and open source (MIT), also at komorebi.tryskepsis.com. Audio uses your phone’s Japanese voice.
      </T>
    </View>
  );
}
