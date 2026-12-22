// Step properties for lesson_step_viewed, matching the website's stepProps() in
// ../app/src/app.js so web and iPhone funnels can be compared in PostHog.
import { E, IX, type Step } from "@/course";

export type RunProps = {
  mode: string;
  lesson_id: string | null;
  unit_id: string | null;
  short_lesson: boolean;
  start_from: string;
};

/** What the player is looking at at step `i`, plus the run properties. Pure: same inputs, same props. */
export function stepProps(props: RunProps, steps: Step[], i: number) {
  const q = steps[i] ?? null;
  const itemId = q && "itemId" in q ? q.itemId : null;
  const it = itemId ? IX.items.get(itemId) : undefined;
  return {
    ...props,
    step: i,
    steps: steps.length,
    step_type: q ? q.type : null,
    item_id: itemId,
    item_kind: it ? it.kind : null,
    item_label: it ? E.labelOf(it) : q && "word" in q && q.word ? q.word : null,
    retry: !!q && "label" in q && q.label === "Try again",
    guess: !!q && "guess" in q && q.guess === true,
    warmup: !!q && "warmup" in q && q.warmup === true,
  };
}
