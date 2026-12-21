// The Words tab when Japanese is the course: everything learned so far in Komorebi (Japanese), to revise at any time.
// Three lists (vocabulary, expressions, grammar), grouped by lesson, with search, the phone's
// Japanese voice, and a "hide English" switch to test yourself (tap a card to reveal it).
import { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";

import { Card, Eyebrow, Icon, T } from "@/components/ui";
import { haptic } from "@/lib/feedback";
import { useApp } from "@/lib/store";
import { notebook, type NotebookItem, type NotebookTab } from "@/komorebi";
import { font, useTheme } from "@/theme";
import { Ja } from "./questions";

const TABS: { id: NotebookTab; label: string; empty: string }[] = [
  { id: "vocab", label: "Vocabulary", empty: "Words and characters from your lessons show up here." },
  { id: "expressions", label: "Expressions", empty: "Whole sentences from your lessons show up here." },
  { id: "grammar", label: "Grammar", empty: "Grammar points from your lessons show up here." },
];

function Entry({ it, hide }: { it: NotebookItem; hide: boolean }) {
  const c = useTheme();
  const [shown, setShown] = useState(false);
  const covered = hide && !shown;
  const reveal = () => { if (!covered) return; haptic.tap(); setShown(true); };
  const cover = covered && (
    <T w="heavy" size={14} color={c.brand}>Tap to show the English</T>
  );
  if (it.kind === "grammar") {
    return (
      <Card style={{ gap: 10 }} onPress={covered ? reveal : undefined}>
        <T w="black" size={18}>{it.title}</T>
        {covered ? cover : <T w="semibold" size={15}>{it.explanation}</T>}
        {it.examples.map((e, i) => (
          <View key={i} style={{ borderTopWidth: 1, borderTopColor: c.line, paddingTop: 8 }}>
            <Ja p={e} size={18} meaning={!covered} />
          </View>
        ))}
      </Card>
    );
  }
  return (
    <Card style={{ gap: 8 }} onPress={covered ? reveal : undefined}>
      <Ja p={it} size={it.kind === "sentence" ? 20 : 26} meaning={!covered} />
      {cover}
      {!covered && it.kind !== "sentence" && !!it.note && <T w="semibold" size={13} color={c.muted}>{it.note}</T>}
    </Card>
  );
}

export function KomorebiNotebook() {
  const s = useApp();
  const c = useTheme();
  const [tab, setTab] = useState<NotebookTab>("vocab");
  const [query, setQuery] = useState("");
  const [hide, setHide] = useState(false);
  const sections = notebook(s.komorebi, tab, query);
  const counts = Object.fromEntries(TABS.map((t) => [t.id, notebook(s.komorebi, t.id).reduce((n, x) => n + x.items.length, 0)]));
  const current = TABS.find((t) => t.id === tab)!;

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
      contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 48 }}>
      <View style={{ flexDirection: "row", gap: 6, padding: 4, borderRadius: 14, backgroundColor: c.surface2 }}>
        {TABS.map((t) => {
          const on = t.id === tab;
          return (
            <Pressable key={t.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => { haptic.tap(); setTab(t.id); }}
              style={{ flex: 1, alignItems: "center", paddingVertical: 8, borderRadius: 10, backgroundColor: on ? c.surface : "transparent" }}>
              <T w="black" size={14} color={on ? c.ink : c.muted}>{t.label}</T>
              <T w="bold" size={12} color={c.muted}>{counts[t.id]}</T>
            </Pressable>
          );
        })}
      </View>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <TextInput value={query} onChangeText={setQuery} placeholder="Search Japanese, romaji or English" placeholderTextColor={c.muted}
          autoCapitalize="none" autoCorrect={false} spellCheck={false} clearButtonMode="while-editing" returnKeyType="search"
          style={{ flex: 1, fontFamily: font.bold, fontSize: 16, color: c.ink, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 2, borderColor: c.line, backgroundColor: c.surface }} />
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: hide }} accessibilityLabel="Hide English"
          onPress={() => { haptic.tap(); setHide(!hide); }}
          style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, borderWidth: 2, borderColor: hide ? c.brand : c.line, backgroundColor: hide ? c.brandSoft : c.surface }}>
          <Icon name={hide ? "eye.slash.fill" : "eye.fill"} size={16} color={hide ? c.brand : c.muted} />
          <T w="heavy" size={13} color={hide ? c.brand : c.muted}>Quiz me</T>
        </Pressable>
      </View>

      {sections.length === 0 && (
        <Card style={{ gap: 6, alignItems: "center" }}>
          <T w="black" size={17}>{query ? "Nothing matches" : "Nothing here yet"}</T>
          <T w="semibold" size={14} color={c.muted} style={{ textAlign: "center" }}>{query ? "Try another spelling, or the English meaning." : current.empty}</T>
        </Card>
      )}

      {sections.map(({ lesson, unit, items }) => (
        // Re-mount entries when "Quiz me" flips, so every card covers itself again.
        <View key={`${lesson.id}-${hide}`} style={{ gap: 8 }}>
          <View>
            <Eyebrow>{unit.title}</Eyebrow>
            <T w="black" size={17}>{lesson.title}</T>
          </View>
          {items.map((it) => <Entry key={it.id} it={it} hide={hide} />)}
        </View>
      ))}
    </ScrollView>
  );
}
