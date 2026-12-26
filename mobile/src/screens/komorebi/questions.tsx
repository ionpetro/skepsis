// Komorebi's step views: the teaching card and the four question types its engine builds
// (choice, sentence tiles, typed romaji, scenario, speak). Each reports onAnswer(ok, ..., picked) with what was chosen, for the answer log;
// the runner owns scoring and feedback. Japanese is read aloud by the phone's own voice (expo-speech).
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { Btn, Card, Eyebrow, Icon, T } from "@/components/ui";
import { haptic } from "@/lib/feedback";
import { speakJapanese } from "@/lib/japanese-voice";
import { KOMOREBI_IMAGES, type KImage } from "@/komorebi/images";
import { KE, KIX, type KChoiceQ, type KItem, type KPhrase, type KRomajiQ, type KScenarioQ, type KSpeakQ, type KTilesQ } from "@/komorebi";
import { Label, Option } from "@/screens/lesson/questions";
import { font, useTheme } from "@/theme";

const JA_FONT = "Hiragino Sans";

export function speak(text: string, rate?: number) {
  speakJapanese(text, rate).catch(() => {});
}

export function SpeakBtn({ text }: { text: string }) {
  const c = useTheme();
  return (
    <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel="Listen" onPress={() => { haptic.tap(); speak(text); }}
      style={({ pressed }) => ({ width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: c.brandSoft, opacity: pressed ? 0.7 : 1 })}>
      <Icon name="speaker.wave.2.fill" size={18} color={c.brand} />
    </Pressable>
  );
}

/** Japanese, with its kana reading (when different) and romaji underneath. */
export function Ja({ p, size = 34, meaning = true }: { p: Partial<KPhrase> & { ja: string }; size?: number; meaning?: boolean }) {
  const c = useTheme();
  return (
    <View style={{ gap: 2 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <T selectable style={{ fontFamily: JA_FONT, fontWeight: "700", fontSize: size, lineHeight: Math.round(size * 1.3), flexShrink: 1 }}>{p.ja}</T>
        <SpeakBtn text={p.ja} />
      </View>
      {!!p.kana && p.kana !== p.ja && <T selectable size={15} color={c.muted} style={{ fontFamily: JA_FONT }}>{p.kana}</T>}
      {!!p.romaji && <T w="heavy" size={16} color={c.brand}>{p.romaji}</T>}
      {meaning && !!p.meaning && <T w="bold" size={16}>{p.meaning}</T>}
    </View>
  );
}

const KIND_LABEL: Record<string, string> = { word: "New phrase", character: "New character", sentence: "Sentence", grammar: "Grammar", culture: "Culture" };

export function Teach({ itemId }: { itemId: string }) {
  const c = useTheme();
  const it = KIX.items.get(itemId) as KItem | undefined;
  if (!it) return null;
  return (
    <View style={{ gap: 16 }}>
      <Eyebrow color={c.brand}>{KIND_LABEL[it.kind] ?? "Learn"}</Eyebrow>
      {(it.kind === "word" || it.kind === "character") && (
        <Card style={{ gap: 12 }}>
          <Ja p={it} size={38} />
          <T w="semibold" size={15}>{it.say}</T>
          {!!it.note && <T w="semibold" size={14} color={c.muted}>{it.note}</T>}
          {it.example && <View style={{ borderTopWidth: 1, borderTopColor: c.line, paddingTop: 10 }}><Ja p={it.example} size={20} /></View>}
        </Card>
      )}
      {it.kind === "sentence" && (
        <Card style={{ gap: 12 }}>
          <Ja p={it} size={26} />
          <T w="semibold" size={15}>{it.say}</T>
        </Card>
      )}
      {it.kind === "grammar" && (
        <Card style={{ gap: 12 }}>
          <T w="black" size={21}>{it.title}</T>
          <T w="semibold" size={16}>{it.explanation}</T>
          {it.examples.map((e, i) => <View key={i} style={{ borderTopWidth: 1, borderTopColor: c.line, paddingTop: 10 }}><Ja p={e} size={20} /></View>)}
        </Card>
      )}
      {it.kind === "culture" && (
        <Card style={{ gap: 12 }}>
          <Eyebrow>{it.place}</Eyebrow>
          <T w="black" size={21}>{it.title}</T>
          <T w="semibold" size={16}>{it.body}</T>
          {it.phrase && <Ja p={it.phrase} size={20} />}
        </Card>
      )}
      {KOMOREBI_IMAGES[it.id] && <Picture img={KOMOREBI_IMAGES[it.id]} />}
    </View>
  );
}

/** A culture picture (photo, print or stroke-order GIF) with its caption and credit. Tall pictures are capped so the card stays readable. */
function Picture({ img }: { img: KImage }) {
  const c = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <View style={{ borderRadius: 16, overflow: "hidden", backgroundColor: img.diagram ? "#fff" : c.brandSoft, alignItems: "center" }}>
        <Image source={img.source} accessibilityLabel={img.caption} contentFit="contain" autoplay
          style={{ width: "100%", aspectRatio: Math.max(img.ratio, 0.75), maxHeight: 420 }} />
      </View>
      <T w="semibold" size={14}>{img.caption}</T>
      <T size={11} color={c.muted}>{img.credit}</T>
    </View>
  );
}

type St = "idle" | "right" | "wrong" | "dim";

export function Choice({ q, onAnswer }: { q: KChoiceQ; onAnswer: (ok: boolean, picked: string) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const st = (i: number): St => (picked === null ? "idle" : q.options[i] === q.answer ? "right" : i === picked ? "wrong" : "dim");
  return (
    <View style={{ gap: 18 }}>
      <Label text={q.label} guess={q.guess} />
      {!!q.title && <T w="heavy" size={15}>{q.title}</T>}
      <T w="heavy" size={21}>{q.prompt}</T>
      {!!q.ja && <Ja p={{ ja: q.ja, kana: q.kana, romaji: q.romaji }} meaning={false} />}
      <View style={{ gap: 10 }}>
        {q.options.map((o, i) => (
          <Option key={o} label={o} k={i + 1} state={st(i)} onPress={() => { setPicked(i); onAnswer(o === q.answer, o); }} />
        ))}
      </View>
    </View>
  );
}

export function Scenario({ q, onAnswer }: { q: KScenarioQ; onAnswer: (ok: boolean, why: string, picked: string) => void }) {
  const c = useTheme();
  const [picked, setPicked] = useState<number | null>(null);
  const st = (i: number): St => (picked === null ? "idle" : i === q.answer ? "right" : i === picked ? "wrong" : "dim");
  return (
    <View style={{ gap: 16 }}>
      <Label text={q.label} />
      <T w="black" size={19}>{q.title}</T>
      <Card style={{ backgroundColor: c.surface2 }}><T w="semibold" size={16}>{q.scene}</T></Card>
      <T w="heavy" size={19}>{q.prompt}</T>
      <View style={{ gap: 10 }}>
        {q.options.map((o, i) => (
          <Option key={i} label={o.text} k={i + 1} state={st(i)} onPress={() => { setPicked(i); onAnswer(i === q.answer, o.why, o.text); }} />
        ))}
      </View>
    </View>
  );
}

export function Tiles({ q, onAnswer }: { q: KTilesQ; onAnswer: (ok: boolean, picked: string) => void }) {
  const c = useTheme();
  const [chosen, setChosen] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const byKey = new Map(q.tiles.map((t) => [t.key, t]));
  const check = () => {
    setChecked(true);
    // Tiles for a line to say are romaji words, without Japanese script.
    const picked = chosen.map((k) => byKey.get(k)!), script = picked.some((t) => t.romaji);
    const words = picked.map((t) => t.romaji || t.ja).join(" ");
    onAnswer(KE.buildOk(q, chosen), script ? `${picked.map((t) => t.ja).join("")} (${words})` : words);
  };
  const tile = (k: number, onPress: () => void, used = false) => {
    const t = byKey.get(k)!;
    return (
      <Pressable key={k} disabled={checked || used} onPress={() => { haptic.tap(); onPress(); }} accessibilityRole="button" accessibilityLabel={t.romaji || t.ja}
        style={({ pressed }) => ({
          paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, borderCurve: "continuous", borderWidth: 2, borderColor: c.line,
          backgroundColor: used ? c.surface2 : c.surface, opacity: used ? 0.35 : 1, boxShadow: `0 ${pressed ? 1 : 3}px 0 ${c.line}`,
          transform: [{ translateY: pressed ? 2 : 0 }], alignItems: "center",
        })}>
        <T style={{ fontFamily: JA_FONT, fontWeight: "700", fontSize: 20 }}>{t.ja}</T>
        {!!t.romaji && <T w="bold" size={11} color={c.muted}>{t.romaji}</T>}
      </Pressable>
    );
  };
  return (
    <View style={{ gap: 18 }}>
      <Label text={q.label} />
      <T w="heavy" size={21}>Build: “{q.prompt}”</T>
      <View style={{ minHeight: 70, flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 10, borderRadius: 14, borderWidth: 2, borderStyle: "dashed", borderColor: c.line }}>
        {chosen.map((k) => tile(k, () => setChosen(chosen.filter((x) => x !== k))))}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {q.tiles.map((t) => tile(t.key, () => setChosen([...chosen, t.key]), chosen.includes(t.key)))}
      </View>
      {!checked && <Btn label="Check" disabled={!chosen.length} onPress={check} />}
    </View>
  );
}

export function Romaji({ q, onAnswer }: { q: KRomajiQ; onAnswer: (ok: boolean, picked: string) => void }) {
  const c = useTheme();
  const [text, setText] = useState("");
  const [checked, setChecked] = useState(false);
  const check = () => { if (!text.trim() || checked) return; setChecked(true); onAnswer(KE.acceptsRomaji(q.answer, text), text.trim()); };
  return (
    <View style={{ gap: 18 }}>
      <Label text={q.label} />
      <T w="heavy" size={21}>{q.prompt}</T>
      <Ja p={{ ja: q.ja }} meaning={false} size={38} />
      <TextInput value={text} onChangeText={setText} editable={!checked} autoCapitalize="none" autoCorrect={false} spellCheck={false}
        placeholder="e.g. konnichiwa" placeholderTextColor={c.muted} returnKeyType="done" onSubmitEditing={check} autoFocus
        style={{ fontFamily: font.heavy, fontSize: 20, color: c.ink, padding: 14, borderRadius: 14, borderWidth: 2, borderColor: c.line, backgroundColor: c.surface }} />
      <T w="semibold" size={13} color={c.muted}>Long vowels: type ō as ou or oo, ū as uu.</T>
      {!checked && <Btn label="Check" disabled={!text.trim()} onPress={check} />}
    </View>
  );
}

/** One spoken line with normal and slow playback. */
function Line({ who, p }: { who: string; p: KPhrase }) {
  const c = useTheme();
  return (
    <Card style={{ gap: 8 }}>
      <Eyebrow>{who}</Eyebrow>
      <Ja p={p} size={24} />
      <Pressable accessibilityRole="button" accessibilityLabel="Slow replay" hitSlop={8} onPress={() => { haptic.tap(); speak(p.ja, 0.5); }}>
        <T w="heavy" size={14} color={c.brand}>Slow replay</T>
      </Pressable>
    </Card>
  );
}

/**
 * Talk with Risa: hear her line, answer out loud from the English cue, then reveal the model answer and grade
 * yourself (the grade only decides when the card comes back). Shadow mode: hear a line and say it right after.
 */
export function Speak({ q, onAnswer }: { q: KSpeakQ; onAnswer: (ok: boolean, picked: string) => void }) {
  const c = useTheme();
  const shadow = q.mode === "shadow";
  const [shown, setShown] = useState(shadow);
  const [picked, setPicked] = useState<number | null>(null);
  const st = (i: number): St => (picked === null ? "idle" : i === picked ? (i === 0 ? "right" : "wrong") : "dim");
  return (
    <View style={{ gap: 16 }}>
      <Label text={q.label} />
      <T w="black" size={19}>{q.title}</T>
      <Line who={shadow ? "Listen, then say it right after" : "Risa"} p={q.risa} />
      {shadow
        ? <T w="semibold" size={16}>Play it, say it straight after at the same speed, then once more with the slow replay.</T>
        : <View style={{ gap: 4 }}><T w="heavy" size={15} color={c.muted}>Answer out loud</T><T w="heavy" size={21}>{q.prompt}</T></View>}
      {!shown && <Btn label="I said it, show the answer" onPress={() => { haptic.tap(); setShown(true); speak(q.model.ja); }} />}
      {shown && (
        <View style={{ gap: 10 }}>
          {!shadow && <Line who="You could say" p={q.model} />}
          <T w="semibold" size={13} color={c.muted}>Be honest: this only decides when the card comes back.</T>
          <Option label="I said it (close is fine)" k={1} state={st(0)} onPress={() => { setPicked(0); onAnswer(true, "said it"); }} />
          <Option label="Not yet, show it again soon" k={2} state={st(1)} onPress={() => { setPicked(1); onAnswer(false, "not yet"); }} />
        </View>
      )}
    </View>
  );
}
