import { beforeEach, describe, expect, it } from "@jest/globals";

import { E, IX, type Step } from "@/course";
import { getState, resetAll } from "./store";
import { stepProps } from "./step-props";

beforeEach(() => resetAll());

const props = { mode: "lesson", lesson_id: "u1l1", unit_id: "u1", short_lesson: true, start_from: "auto" };

describe("lesson_step_viewed properties", () => {
  it("mirrors the web properties for the short lesson's opening guess question", () => {
    const steps = E.buildLesson(IX, getState(), "u1l1", 1, { short: true });
    expect(steps[0].type).toBe("mcq");
    const first = steps[0] as { itemId: string | null };
    const p = stepProps(props, steps, 0);
    expect(p).toEqual({
      ...props,
      step: 0,
      steps: steps.length,
      step_type: "mcq",
      item_id: first.itemId,
      item_kind: IX.items.get(first.itemId!)!.kind,
      item_label: E.labelOf(IX.items.get(first.itemId!)!),
      retry: false,
      guess: true,
      warmup: true,
    });
  });

  it("marks a requeued step as a retry", () => {
    const steps = E.buildLesson(IX, getState(), "u1l1", 1, { short: true });
    const q = steps[0] as Step & { label: string };
    const retry = { ...q, label: "Try again" } as Step;
    const p = stepProps(props, [...steps, retry], steps.length);
    expect(p.retry).toBe(true);
    expect(p.step).toBe(steps.length);
    expect(p.guess).toBe(!!(q as { guess?: boolean }).guess);
  });

  it("handles an index past the end (quit after the last step)", () => {
    const steps = E.buildLesson(IX, getState(), "u1l1", 1, { short: true });
    const p = stepProps(props, steps, steps.length);
    expect(p.step).toBe(steps.length);
    expect(p.steps).toBe(steps.length);
    expect(p.step_type).toBe(null);
    expect(p.item_id).toBe(null);
    expect(p.item_kind).toBe(null);
    expect(p.item_label).toBe(null);
    expect(p.retry).toBe(false);
    expect(p.guess).toBe(false);
    expect(p.warmup).toBe(false);
  });
});
