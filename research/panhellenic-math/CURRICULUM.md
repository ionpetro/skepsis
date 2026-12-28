# Panhellenic mathematics course plan for Skepsis

Drafted 2026-12-10. Updated 2026-12-11 after the first full-coverage implementation pass: 7 maths units, 44 lessons, 89 concept items and 227 authored checks are now implemented in `app/src/math-content.js`. This is breadth-first syllabus coverage, not yet the full depth, proof-writing practice or authentic timed past-paper layer described below.

## 1. Product decision

Recommendation: build this as a **separate math course/track**, not as another lesson inside the Greek-etymology course.

Why:

- Different audience: Greek Γ΄ Λυκείου candidates, not US professionals learning Greek roots.
- Different language: the course should be Greek-first, using school terminology exactly. The existing Skepsis voice is English-first.
- Different pedagogy: math needs multi-step derivations, proof scaffolds, graphs, exact symbolic input and exam-style synthesis. Vocabulary MCQ mechanics are not enough.
- Different success metric: mastery and exam performance, not only streak/XP.

Best shape: reuse the Skepsis learning engine, progression, review scheduler, streaks and local-first architecture, but present maths as a distinct course. Possible URLs later: `/maths`, `maths.skepsis.gr`, or a separate Carpe/Gnothi-style app. Do not decide the public surface before Ion reviews the product-strategy risk.

Non-goals for v1:

- Not a replacement for school, a tutor, or past-paper books.
- No claim that freeform handwritten proofs can be perfectly autograded.
- No prediction of “what will be asked this year”.
- No copying proprietary tutoring-school solutions or notes.
- No generic maths course outside the official Panhellenic syllabus.

## 2. Audience and exam target

Primary audience v1: Nikolas, Γ΄ Λυκείου, Ομάδα Προσανατολισμού Θετικών Σπουδών, targeting Electrical Engineering at NTUA. The same paper is taken by candidates in the Economics/Informatics orientation, so the course can later serve both.

Exam year: 2027. Official exam date must be confirmed when the ministry publishes the schedule. For planning only, 3 June 2027 is 175 days after 2026-12-10, matching the early-June pattern, but it is not yet an official fact.

Language: modern Greek. Mathematical notation in standard school form. Tone: calm, precise, non-childish, like a strong schoolteacher rather than a game mascot.

## 3. Source hierarchy

Every syllabus, theorem and exercise must cite the strongest available source. No fact should come from model memory.

1. **Official syllabus decision**: Ministry decision 90176/Δ2, 6 July 2026, ΦΕΚ Β΄ 4210/13 July 2026. PDF: `https://www.minedu.gov.gr/publications/90176_%CE%942_06_07_26_%CE%95%CE%9E%CE%95%CE%A4%CE%91%CE%A3%CE%A4%CE%95%CE%91_%CE%A5%CE%9B%CE%97_2027.pdf`
2. **Official textbook**: «Μαθηματικά – Β΄ Μέρος», Γ΄ Γενικού Λυκείου, Ανδρεαδάκης, Κατσαργύρης, Μέτης, Μπρουχούτας, Παπασταυρίδης, Πολύζος. Official ebooks.edu.gr publication, code 22-0273.
3. **Official past papers**: panellinies.edu.gr, Mathematics ΓΕΛ, especially June 2022-2026 and September papers.
4. **Official exam timetable**, when published.
5. **Teacher-written solutions and commentary**: secondary only, useful for grading expectations and common mistakes; never copied.
6. **Learning-science sources**: retrieval practice, spacing, interleaving, feedback, Duolingo HLR/streak findings already summarized in `RESEARCH.md` and the latest research notes.

Downloaded local research copies now live in `~/scratch/panhellenic-plan/math-papers/` and `~/scratch/panhellenic-plan/yli2027.pdf` for extraction and checking.

Licensing/copyright flag: official papers and the school textbook are publicly distributed, but that does not automatically mean unlimited republication rights. The course can use them for analysis, citations, syllabus coverage and clearly labelled past-paper practice. Original explanatory content and original variants should be written by us. Before broad public launch, Ion should decide what legal/licensing review is needed.

## 4. Exact 2027 syllabus scope

From the official decision.

### Chapter 1: Όριο – Συνέχεια συνάρτησης

- 1.1 Πραγματικοί αριθμοί
- 1.2 Συναρτήσεις
- 1.3 Μονότονες συναρτήσεις – Αντίστροφη συνάρτηση
- 1.4 Όριο συνάρτησης στο x0 ∈ R
- 1.5 Ιδιότητες των ορίων, without proofs in the subsection “Τριγωνομετρικά όρια”
- 1.6 Μη πεπερασμένο όριο στο x0
- 1.7 Όρια συνάρτησης στο άπειρο
- 1.8 Συνέχεια συνάρτησης

### Chapter 2: Διαφορικός Λογισμός

- 2.1 Η έννοια της παραγώγου, without “Κατακόρυφη εφαπτομένη”
- 2.2 Παραγωγίσιμες συναρτήσεις – Παράγωγος συνάρτηση, without proofs of `(ημx)' = συνx` and `(συνx)' = -ημx`
- 2.3 Κανόνες παραγώγισης, without proof of the product-rule theorem
- 2.4 Ρυθμός μεταβολής
- 2.5 Θεώρημα Μέσης Τιμής Διαφορικού Λογισμού
- 2.6 Συνέπειες του Θεωρήματος Μέσης Τιμής
- 2.7 Τοπικά ακρότατα συνάρτησης, without the final second-derivative criterion
- 2.8 Κυρτότητα – Σημεία καμπής, only for functions at least twice differentiable inside their domain
- 2.9 Ασύμπτωτες – Κανόνες De L’Hospital
- 2.10 Μελέτη και χάραξη γραφικής παράστασης

### Chapter 3: Ολοκληρωτικός Λογισμός

- 3.1 Αόριστο ολοκλήρωμα, only “Αρχική συνάρτηση”, with the official table of antiderivatives from the teaching guidelines
- 3.4 Ορισμένο ολοκλήρωμα
- 3.5 `F(x)=∫ₐˣ f(t)dt`, only insofar as needed for the Fundamental Theorem and the connection of differential/integral calculus; no exercises/applications on generalized upper-limit forms
- 3.7 Εμβαδόν επιπέδου χωρίου, without application 3

### General exclusions

- Starred theorems, propositions, proofs and exercises are not taught/examined.
- Textbook applications and examples are not examinable as theory or exercises, though they may be used as lemmas or help in solutions.
- Exercises involving logarithms with bases other than `e` and `10` are excluded.
- Textbook exercises depending on trigonometric sum/difference/double-angle formulas are excluded.

## 5. What the exam rewards

Analysis of official June papers 2022-2026. Small sample, so use as structure evidence, not prediction.

| Paper part | Marks | Stable shape | Skills trained |
|---|---:|---|---|
| Θέμα Α | 25 | One proof or theorem/definitions, then 5 Σωστό/Λάθος | Exact theory memory, theorem conditions, counterexamples, precise definitions |
| Θέμα Β | 25 | 3-4 linked but standard questions | Function operations, composition/inverse, domain, monotonicity, limits, asymptotes, continuity |
| Θέμα Γ | 25 | More advanced synthesis | Tangent/rate/motion, extrema, roots, function behaviour, small proofs |
| Θέμα Δ | 25 | Hardest synthesis | Rolle/MVT/IVT reasoning, number of roots, inequalities, integrals, areas, chained proof steps |

Observed recurring skills across 2022-2026:

- Exact number/existence of roots using monotonicity, Bolzano/IVT, Rolle/MVT.
- Composite and inverse functions.
- Limits, asymptotes, continuity.
- Tangent lines and motion/rate-of-change setups.
- Monotonicity/extrema and occasionally convexity/inflection.
- Definite integrals, antiderivatives and area.
- Multi-part proofs where later parts depend on earlier results.

Course implication: do not teach chapters as isolated schoolbook sections. Every core skill must later reappear inside B/C/D-style synthesis.

## 6. Learning design

Use what worked in Skepsis, adapted for deep work.

- **Retrieval first**: students must produce answers, not reread notes.
- **Immediate feedback**: after every step, with the exact mathematical reason.
- **Spaced review**: keep Leitner initially; upgrade to FSRS only after real usage data.
- **Interleaving**: once limits, derivatives and integrals exist, review sets mix them deliberately.
- **Worked-example fading**: first show full solution, then remove one step, then ask the student to supply two steps, then solve independently.
- **Error-focused practice**: common mistakes become explicit “spot the invalid step” exercises.
- **No speed pressure in learning mode**: maths needs thinking time. Speed belongs only in optional timed exam practice.
- **Streak credit stays simple**: one completed lesson or review session per day. Do not tie streaks to XP targets.
- **XP design**: reward completion, correction of mistakes and mastery maintenance. Avoid large XP for guessing quickly.

Lesson shape:

1. Hook or target exam skill, 10 seconds.
2. Retrieval prerequisite check, 1-2 questions.
3. Concept or method in plain Greek, compact.
4. Worked example.
5. Faded example.
6. Student production.
7. Trap/error question.
8. Spaced interleaved review.
9. “What examiners expect” recap.

A normal lesson should be 8-12 minutes, longer than Skepsis vocabulary lessons. Full exam synthesis sets can be 20-30 minutes but must not be required for daily streak credit.

## 7. Exercise types needed

The existing Skepsis formats are insufficient. Carpe already shows a direction with `type`, `steps`, `transform`, `spot`, `bucket`, matching and typed answers. Maths needs a broader but disciplined set.

| Type | Purpose | Example |
|---|---|---|
| `tf` | Theory, theorem conditions, subtle misconceptions | “Αν f συνεχής στο x0 τότε παραγωγίσιμη στο x0” |
| `mcq` | Fast diagnosis and definitions | Correct graphical interpretation of derivative sign |
| `numeric` | Exact numeric answer | Compute a limit or slope |
| `expression` | Symbolic answer | Write `f'(x)` or inverse function |
| `interval` | Interval-set answer | Monotonicity/domain/solution set |
| `steps` | Ordered scaffolded solution | Choose domain → derivative → sign table → conclusion |
| `fill-step` | Complete missing derivation step | Missing algebra/justification inside worked solution |
| `proof-order` | Arrange proof steps | Proof of uniqueness/existence of root |
| `error-spot` | Find invalid inference | Cancelling in a limit, wrong L’Hospital use |
| `theorem-match` | Match theorem to required conditions/conclusion | IVT vs Rolle vs MVT vs Fermat |
| `graph-read` | Read graph or sign chart | Infer monotonicity/extrema/asymptote |
| `graph-build` | Simple interaction with plot/sign chart | Mark intervals, roots, tangent slope sign |
| `area-setup` | Choose/write correct integral expression | Area between curves before computation |
| `mixed-exam` | Linked multi-part B/C/D task | One problem split into exam marks |
| `typed-proof` | Structured proof production | Student selects/inputs assertions in sequence; human-model rubric, not perfect autograding |

Important: v1 should not promise handwritten freeform grading. Structure proof practice so automated feedback is honest.

## 8. Technical architecture spike before implementation

Skepsis is dependency-light and static. Math rendering/input can easily become bloated or brittle, so run a focused spike first.

Components to evaluate:

1. **Rendering**: KaTeX preferred over MathJax if bundle size is acceptable. Must render offline in the static app.
2. **Input**: MathLive is the obvious math-input editor, but mobile behavior, licensing, bundle size and integration cost need testing. Fallback: structured plain-text input with a small on-screen symbol pad.
3. **Symbolic equivalence**: exact answer checking is hard. Test `nerdamer` or a small custom normalizer. Numeric tolerance is not enough for exact mathematics.
4. **Graphs**: custom SVG may be enough for v1. JSXGraph is powerful but heavier. Start with static/precomputed graph SVGs plus limited interaction.
5. **Content schema**: extend item schema rather than overload vocabulary fields.

Spike acceptance checks:

- Renders a lesson offline after build.
- Mobile Safari input is usable.
- Correctly accepts equivalent simple expressions such as `2x+2`, `2(x+1)`, `(4x+4)/2` where mathematically equivalent.
- Does not accept a wrong expression merely because it matches at one sampled point.
- Bundle size increase documented before adopting the dependency.

## 9. Data schema sketch

Every course item should be machine-checkable and source-backed.

```js
{
  id: "m-u4-l2-deriv-product-03",
  kind: "skill", // theory | definition | skill | method | trap | exam | review
  chapter: "2",
  section: "2.3",
  exam: ["A", "B", "C"],
  difficulty: 2,
  prereq: ["m-u4-l1-derivative-rules"],
  promptTeX: "...",
  answer: { type: "expression", value: "...", accept: ["..."] },
  solution: [
    { tex: "...", because: "product rule" },
    { tex: "...", because: "simplification" }
  ],
  misconception: "forgetting derivative of second factor",
  src: "schoolbook 2.3; exam taxonomy 2022-26; original exercise",
  status: "original" // official | adapted | original
}
```

Review scheduling should target **skills and theorem cards**, not just individual exercises. If a student fails product-rule differentiation in three different contexts, the scheduler should recognize the same underlying skill.

## 10. Course map

Implemented v1 coverage is intentionally breadth-first. Each lesson has explicit prerequisites, outcomes and an 8-12 minute estimate. The maths track unlocks independently from the Greek-etymology track; lessons inside the maths track still unlock sequentially.

| Unit | Title | Syllabus coverage | Implemented lessons | Status |
|---|---|---|---:|---|
| m0 | Βάσεις και διαγνωστικό | prerequisite algebra, absolute values, domains, exponentials/logarithms/trig inputs | 4 | implemented |
| m1 | Συναρτήσεις, σύνθεση, αντίστροφη | 1.1-1.3 | 5 | implemented |
| m2 | Όρια και συνέχεια | 1.4-1.8 | 7 | implemented |
| m3 | Παράγωγος και κανόνες | 2.1-2.4 | 5 | implemented |
| m4 | Εφαρμογές παραγώγου | 2.5-2.10 | 9 | implemented; first chained root-proof slice |
| m5 | Ολοκληρωτικός λογισμός | 3.1 limited, 3.4, 3.5 limited, 3.7 | 8 | implemented; first deep area slice |
| m6 | Σύνθεση για Πανελλήνιες | integrated A/B/C/D skills | 6 | implemented first pass |

Current implementation totals: **44 lessons, 89 concept items, 227 authored checks**. At 8-12 minutes per lesson, core first-pass material is about **6-9 hours**. One lesson per day is about **6 weeks**; two lessons per day about **3 weeks**. These figures cover only the authored core lessons, not spaced review, second-pass depth, theorem memorisation, handwritten proof practice or authentic timed mocks.

The original 15-unit/105-lesson map remains a useful depth target, not the implemented reality. In particular, the current pass does not yet provide:

- multi-step exam problems with dependent B/C/D subquestions;
- rich proof-ordering, fill-in-proof or error-spotting interactions;
- graph plotting and interactive sign tables;
- enough independent exercises per skill for secure mastery;
- official past-paper timed mocks;
- human-reviewed mathematical sign-off on every authored item.

Approximate next-depth target: expand high-frequency exam skills first (composition/inverse, limits, monotonicity/extrema, Rolle/ΘΜΤ/IVT root arguments, integrals/area), while keeping every new item mapped to the syllabus and taxonomy. Do not present the current 44-lesson pass as a complete replacement for full exam preparation. The first deeper vertical slices now cover area/sign-splitting/intersections/setup with step-ordering/error-spotting and a chained cubic-root proof with persistent exam stems. Expand the same treatment to other high-frequency skills.

## 11. Past-paper content pipeline

Follow the successful Carpe/Gnothi research method.

1. Convert official syllabus into machine-readable rows: chapter, section, inclusion/exclusion, exact wording.
2. Extract the textbook theorem/definition inventory manually or semi-automatically, with page references.
3. Build a past-paper taxonomy for 2022-2026 first, then older papers:
   - paper, year, section, question, marks
   - mathematical objects involved
   - required theorem/method
   - dependency chain
   - trap/misconception
   - difficulty estimate
4. Write original exercises that train the same skill, not superficial copies.
5. Keep a smaller set of exact official past-paper questions for final mocks, clearly labelled by year.
6. Store source and status on every item.
7. Validate all answers independently. For nontrivial symbolic answers, use a solver/CAS check plus human review.
8. Pilot with one real student before scaling authoring.

Past-paper observations must be labelled `[COMPUTED]` when counted mechanically, `[READ]` when manually inspected, and `[INFERENCE]` when interpreting patterns.

## 12. Review and interleaving system

Initial skill mastery state:

- `unseen`
- `learning`
- `fragile`
- `secure`
- `exam_ready`

Transitions should depend on correctness across time and contexts, not one lucky answer.

Example rules:

- First correct answer: `learning`.
- Correct again after at least 1 day: `fragile`.
- Correct in mixed review after 3+ days: `secure`.
- Correct inside a B/C/D synthesis task after 7+ days: `exam_ready`.
- Any conceptual error returns the skill to `learning`, but algebra slips can trigger a shorter correction queue instead.

Interleaving policy:

- During chapter learning: 70% current unit, 30% due older skills.
- After chapter 2 begins: limits/continuity appear weekly.
- After integration begins: derivatives and integrals mixed deliberately.
- Final month: mostly mixed exam tasks, not isolated chapter review.

## 13. Study calendar, tentative

Assuming exam around early June 2027, to be adjusted when official date is published.

### December 2026 – January 2027: foundations + Chapter 1

- Diagnostic and repair prerequisites.
- Functions/composition/inverse.
- Limits and continuity.
- Start daily review habit.
- First mini-synthesis by late January.

### February: core differential calculus

- Derivative meaning/rules.
- Tangents and rate of change.
- First past-paper B-style tasks.
- Continue spaced limits review.

### March: analysis power tools

- Rolle/MVT/Fermat.
- Monotonicity/extrema.
- Convexity/asymptotes/L’Hospital.
- Root-existence proofs.
- Weekly mixed C-style synthesis.

### April: integration + synthesis

- Antiderivatives, definite integrals, FTC.
- Area.
- B/C integration with differential calculus.
- Begin full timed sections.

### May: exam conversion

- Past papers under time.
- Error-log driven review.
- Theory A retrieval daily.
- 2 full mocks per week maximum, with deep correction after each.

### Final week

- No novelty.
- Light mixed retrieval.
- Theorem conditions, common traps, presentation.
- Sleep and exam logistics.

Time budget: 25-40 minutes/day is more realistic than marathon sessions. One lesson or review session counts for streak. Twice-weekly longer synthesis blocks can be added when school workload allows.

## 14. Feedback and grading philosophy

The app should teach how marks are earned.

- Every linked exam task carries a mark split matching the real paper.
- Solutions state the theorem/condition used, not only algebra.
- Wrong final answer after correct method should produce method-credit feedback.
- Error diagnosis should distinguish:
  - concept error
  - theorem condition error
  - algebra error
  - domain error
  - presentation/logic gap
- “Κάθε τεκμηριωμένη λύση είναι αποδεκτή” means alternate valid methods matter. The checker must not enforce one canonical solution path where alternatives exist.

## 15. Acceptance criteria

Before private pilot:

- 100% of official syllabus sections mapped to at least one unit.
- 100% exclusions represented as negative content rules.
- Every theory card cites textbook/section.
- Every exam-pattern claim cites a paper or is labelled inference.
- 0 known incorrect answers after independent review.
- All interactive types render on desktop and mobile without console errors.
- Symbolic checker passes a fixed equivalence suite and rejects a fixed wrong-answer suite.
- u0-u4 pilot lessons completable in 8-12 minutes each.
- Production build passes and bundle-size increase is documented.

Before calling it course-complete:

- All 15 units authored.
- At least 5 full official-paper mock experiences available or linked.
- Spaced review integrates all core skills.
- Student can filter mistakes by chapter, theorem, skill and error type.
- Three consecutive mixed review sessions at 85%+ accuracy on previously fragile skills.
- At least two full timed simulations completed and corrected.

Learning acceptance criteria:

- User can explain why a theorem applies, not merely choose the final answer.
- User can solve unseen original variants, not only memorized past-paper forms.
- Delayed retention is measured after 1, 3, 7 and 14 days.

## 16. Biggest risks

1. **Symbolic input/checking complexity.** This is the main technical risk. Spike first.
2. **Scope explosion.** 1,500 interactions is too much to write blindly. Pilot the first 4 units first.
3. **Autograding illusion.** Multi-step proofs are hard. Use structured scaffolds and honest limits.
4. **Product-positioning confusion.** Maths inside the etymology app can worsen the “two products wearing one skin” problem. Keep surfaces separate even if the engine is shared.
5. **Copyright/licensing.** Need a clear policy before public launch.
6. **Time cost for Nikolas.** The tool must reduce friction, not become another obligation. Daily session design must fit around school.

## 17. Decisions needed before implementation

1. Separate track inside Skepsis or separate app in the Carpe/Gnothi family?
2. Private tool for Nikolas first, or public product from the start?
3. Greek-only UI, or Greek UI with English helper mode?
4. MathLive + CAS dependency, or simpler structured input for v1?
5. How exact should past-paper reuse be: original variants only, or official questions embedded as final mocks?
6. Who performs mathematical review before launch? Ideally at least one mathematician/teacher beyond the primary student user.

## 18. Recommended implementation order

1. Write machine-readable syllabus + past-paper taxonomy.
2. Build technical spike for rendering/input/checking.
3. Implement data schema and one exemplary math lesson.
4. Author u0-u1 manually.
5. Pilot with Nikolas for one week.
6. Fix interaction model before mass authoring.
7. Author u2-u4.
8. Add review/interleaving.
9. Expand to full course only after the first units demonstrably help.

The most important rule: **do not mass-generate the whole course before proving one excellent loop**. One mathematically correct, exam-aligned, well-reviewed lesson is worth more than 1,000 plausible but shallow generated questions.

## 19. Decisions locked with Nikolas on 2026-12-10

- Product shape: **inside the current Skepsis path/app**, not a separate app. Implementation should still visually and structurally separate the Greek-first maths course from the English etymology content as much as possible inside that constraint.
- Audience: **public student beta**, not only a private Nikolas tool. This raises the bar for mathematical review, licensing clarity, mobile UX and correctness before launch.
- Input direction: **MathLive + CAS spike** before committing. The spike must prove mobile input, symbolic equivalence and acceptable bundle size.
- Past papers: **original variants + official mocks**. Use official questions for labelled final timed practice; train skills mainly with original variants.
