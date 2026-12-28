// The first screen a brand-new player sees is the warm-up tap of lesson 1 (the app starts it
// on first launch). It must say what Skepsis is, in Homer's voice, like the website does
// (app/src/app.js › welcome), and it must open on a neutral word, not "erotic" (issue 23).
import { describe, expect, it } from "@jest/globals";

import { E, IX, type McqQ } from "@/course";
import { WELCOME, isWarmupStep } from "./welcome";

const firstSteps = () => E.buildLesson(IX, E.freshState(), "u1l0", 1, { short: true });

describe("lesson 1 welcome", () => {
  it("says the same thing as the website's welcome(q)", () => {
    expect([WELCOME.hello, WELCOME.bold, WELCOME.rest].join(" ")).toBe("Howdy, I'm Homer. Skepsis shows you the Greek hiding in everyday English.");
    expect(WELCOME.sub).toBe("5 quick taps, about a minute. No sign-up.");
  });

  it("shows the welcome only on the warm-up step, never on other steps", () => {
    const steps = firstSteps();
    expect(isWarmupStep(steps[0])).toBe(true);
    for (const s of steps.slice(1)) expect(isWarmupStep(s)).toBe(false);
    expect(isWarmupStep(undefined)).toBe(false);
  });

  it("opens the first screen on a neutral word: telephone (tele = far)", () => {
    const w = firstSteps()[0] as McqQ;
    expect(w.warmup).toBe(true);
    expect(w.word).toBe("telephone");
    expect(w.answer).toBe("tele");
    expect(w.options).toContain("tele");
  });

  it("shows the hint on the first question only: the prompt names the meaning and the tap has no penalty", () => {
    const steps = firstSteps();
    const w = steps[0] as McqQ;
    expect(w.guess).toBe(true);
    expect(w.prompt).toContain("far, at a distance");
    for (const q of steps.slice(1)) {
      if (q.type === "mcq") expect((q as McqQ).prompt).not.toContain("far, at a distance");
    }
  });
});
