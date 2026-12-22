// The welcome on the first screen (the warm-up tap of lesson 1). Same words as the website's
// welcome(q) in app/src/app.js: a brand-new player lands on a bare quiz with no name and no
// "what is this", and most of them left there (issue 23). So Homer says who Skepsis is first.
import { View } from "react-native";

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

/** The welcome belongs only on the warm-up tap: step 0 of a brand-new player's first lesson. */
export function isWarmupStep(step: Step | undefined): boolean {
  return step?.type === "mcq" && step.warmup === true;
}

export function Welcome() {
  const c = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 4 }}>
      <Mascot mood="happy" size={64} />
      <View style={{ flex: 1, backgroundColor: c.surface, borderWidth: 2, borderColor: c.line, borderRadius: 16, borderCurve: "continuous", paddingVertical: 12, paddingHorizontal: 14 }}>
        <T size={15} style={{ lineHeight: 22 }}>
          {WELCOME.hello} <T w="black" size={15} style={{ lineHeight: 22 }}>{WELCOME.bold}</T> {WELCOME.rest}{" "}
          <T size={15} color={c.muted} style={{ lineHeight: 22 }}>{WELCOME.sub}</T>
        </T>
      </View>
    </View>
  );
}
