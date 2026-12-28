// The welcome on the first screen (the warm-up tap of lesson 1). Same words as the website's
// welcome(q) in app/src/app.js: a brand-new player lands on a bare quiz with no name and no
// "what is this", and most of them left there (issue 23). So Homer says who Skepsis is first.
// The bubble types out like the website's does (typewrite() there): the main line char by char,
// the muted sub once the line is done. Skipped entirely when the OS asks for reduced motion.
import { useEffect, useState } from "react";
import { AccessibilityInfo, View } from "react-native";

import type { Step } from "@/course";
import { Mascot } from "@/components/mascot";
import { T } from "@/components/ui";
import { useTheme } from "@/theme";

export const WELCOME = {
  hello: "Howdy, I'm Homer.",
  bold: "Skepsis",
  rest: "shows you the Greek hiding in everyday English.",
  sub: "5 quick taps, about a minute. No sign-up.",
} as const;

const MAIN = `${WELCOME.hello} ${WELCOME.bold} ${WELCOME.rest}`;
const BOLD_START = WELCOME.hello.length + 1;
const BOLD_END = BOLD_START + WELCOME.bold.length;

/** The welcome belongs only on the warm-up tap: step 0 of a brand-new player's first lesson. */
export function isWarmupStep(step: Step | undefined): boolean {
  return step?.type === "mcq" && step.warmup === true;
}

export function Welcome() {
  const c = useTheme();
  const [n, setN] = useState(0);
  const [showSub, setShowSub] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;
    // Asked async (not during render): if the OS asks for reduced motion, Homer says it all at once.
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) { setN(MAIN.length); setShowSub(true); return; }
      // Human speech rhythm: a char at a time with jitter, a beat after commas, a real stop
      // after periods, a breath between the sentence and the sub line. Same feel as typewrite().
      const step = (i: number) => {
        if (cancelled) return;
        setN(i);
        if (i >= MAIN.length) { t = setTimeout(() => setShowSub(true), 300); return; }
        const ch = MAIN[i - 1] ?? "";
        let d = 32 + Math.random() * 22;
        if (",;".includes(ch)) d += 140;
        if (".!?".includes(ch)) d += 280;
        t = setTimeout(() => step(i + 1), d);
      };
      t = setTimeout(() => step(1), 140);
    });
    return () => { cancelled = true; if (t) clearTimeout(t); };
  }, []);
  // The invisible full line holds the bubble's final height from the start, so the question
  // below never jumps while Homer is talking; the typed text is laid over it.
  const typed = MAIN.slice(0, n);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 4 }}>
      <Mascot mood="happy" size={64} />
      <View style={{ flex: 1, backgroundColor: c.surface, borderWidth: 2, borderColor: c.line, borderRadius: 16, borderCurve: "continuous", paddingVertical: 12, paddingHorizontal: 14 }}>
        <T size={15} style={{ lineHeight: 22, opacity: 0 }}>{MAIN} {WELCOME.sub}</T>
        <View style={{ position: "absolute", top: 12, left: 14, right: 14 }}>
          <T size={15} style={{ lineHeight: 22 }}>
            {typed.slice(0, BOLD_START)}
            {typed.length > BOLD_START && <T w="black" size={15} style={{ lineHeight: 22 }}>{typed.slice(BOLD_START, BOLD_END)}</T>}
            {typed.slice(BOLD_END)}
            {showSub && <T size={15} color={c.muted} style={{ lineHeight: 22 }}>{` ${WELCOME.sub}`}</T>}
          </T>
        </View>
      </View>
    </View>
  );
}
