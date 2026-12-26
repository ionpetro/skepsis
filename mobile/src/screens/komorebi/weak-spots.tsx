// The weak spots card on the Study tab: accuracy per skill, what you mix up, and the cards you miss most.
// The button to practise your mistakes is on the Learn tab.
import { useState } from "react";
import { Share, View } from "react-native";

import { Btn, Card, Eyebrow, T } from "@/components/ui";
import { haptic } from "@/lib/feedback";
import { useApp } from "@/lib/store";
import { KE, KIX } from "@/komorebi";
import { useTheme } from "@/theme";

/** What you get wrong, from every card's right/wrong counts and the answer log (kept on the phone). */
export function WeakSpots() {
  const s = useApp();
  const c = useTheme();
  const k = s.komorebi;
  const [all, setAll] = useState(false);
  const w = KE.weakSpots(KIX, k);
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
          <T w="bold" size={12} color={c.muted}>{m.kind.toUpperCase()}  </T>{m.picked || m.answer ? <>you said <T w="black" size={14} color={c.clay}>{m.picked}</T> instead of <T w="black" size={14} color={c.olive}>{m.answer}</T></> : "right words, wrong order"}{m.count > 1 ? ` · ${m.count}×` : ""}
        </T>
      )) : <T w="semibold" size={13} color={c.muted}>Nothing yet. From now on every answer is saved on this phone, so mix-ups like ni vs de show up here.</T>}
      {missed.length > 0 && <T w="heavy" size={14} style={{ marginTop: 4 }}>Cards you miss most</T>}
      {missed.map((m) => (
        <T key={m.id} w="semibold" size={13}>{m.label}{m.meaning ? ` = ${m.meaning}` : ""} <T w="bold" size={12} color={c.muted}>· wrong {m.wrong}×, right {m.right}×</T></T>
      ))}
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Btn label={all ? "Show less" : "Show everything"} tone="ghost" small block={false} style={{ flex: 1 }} onPress={() => { haptic.tap(); setAll(!all); }} />
        <Btn label="Share report" icon="square.and.arrow.up" tone="ghost" small block={false} style={{ flex: 1 }} onPress={share} />
      </View>
    </Card>
  );
}
