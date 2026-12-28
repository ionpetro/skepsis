# Analytics

Skepsis decides what to build from how people actually use it. Every user-facing change must be measurable. This file lists what we track and the rules for adding to it.

## The rule

Every user-facing PR must:

1. **Name the number it should move**, e.g. "lesson 2 starts per lesson 1 finish" or "share of first visits that answer a question".
2. **Add the events needed to measure it**, or point to existing ones that already do.
3. **Say when we will check**, e.g. "two weeks after deploy".

No measurement, no merge. Content-only and test-only PRs are exempt.

## How it works

- **Tool:** [PostHog](https://posthog.com), US cloud.
- **Web:** `track(event, props)` in `app/src/app.js` sends one event. It never throws: analytics must never break the app.
- **Only production reports.** The PostHog snippet (built by `app/site.mjs`) loads only on `tryskepsis.com`. Localhost, Vercel previews and the claude.ai version send nothing, so you can test freely.
- **No key, no analytics.** The build adds PostHog only when `POSTHOG_KEY` is set in `app/.env` (not in git). Contributors build without it.
- **iPhone app:** `track()` in `mobile/src/lib/analytics.ts`, `surface` = `ios`. Most event names match the web, but not all (e.g. iOS sends `daily_goal_met`, the web sends `daily_goal_reached`), and iOS has its own events (`chest_opened`, `quest_claimed`, …). The table below is the web list. Documenting iOS and aligning names is open work.
- **Privacy:** nothing the user types is sent. Session replays mask all inputs. No accounts, no names, no emails.

## Properties on every event

| Property | Meaning |
|---|---|
| `app` | always `skepsis` (other family apps share the same setup with their own value) |
| `surface` | `web` or the mobile platform |
| `likely_bot` | headless browser, crawler user agent, or an 800x600 screen. Filter `likely_bot != true` when counting people |
| `total_xp`, `today_xp`, `goal_xp`, `streak`, `learned`, `lessons_done`, `days_active`, `onboarded` | the player's progress at the time of the event |
| `first_source`, `first_seen` | where and when this browser first arrived |

## Events

| Event | When | Key properties |
|---|---|---|
| `app_opened` | every page load | `first_visit`, `days_since_last_visit`, `referrer_host`, `utm_*`, `ref`, `streak_lost`, `entry_tab` |
| `streak_lost` | on open, if the streak broke | `lost_streak`, `last_active` |
| `onboarding_completed` | intro finished (on the public site: fires automatically on first load, `auto: true`) | `goal_xp` |
| `lesson_started` | a lesson, roundup or practice starts | `mode`, `lesson_id`, `unit_id`, `start_from` (`auto`, `next_lesson`, `tap`), `short_lesson` |
| `lesson_step_viewed` | every screen in a lesson or rodeo | `step`, `steps`, `step_type`, `item_id`, `item_kind`, `item_label`, `retry`, `guess`, `warmup` |
| `question_answered` | every answer, guesses too (`graded: false`) | step properties + `correct`, `chosen` (predefined choices only — mcq, tf, build, spot; **never typed answers**, #20), `answer`, `ms`, `timed_out`, `mistakes`, `combo` |
| `lesson_quit` / `rodeo_quit` | closed before the end | step properties + `answered`, `right`, `misses`, `seconds`, `seconds_on_step`, `on_feedback` |
| `lesson_completed` | lesson finished | `accuracy`, `perfect`, `xp`, `seconds`, `misses`, `retries`, `first_time`, `streak` |
| `daily_goal_reached` | today's XP crosses the goal | `goal_xp`, `today_xp` |
| `streak_extended` | streak goes up | `streak`, `best_streak`, `used_freeze` |
| `rodeo_started` / `rodeo_finished` | the rodeo game | `rides`, `best`, `new_best`, `xp`, `seconds` |
| `reminders_set` | daily reminder chosen | `via` (e.g. `calendar`) |
| `star_prompt_shown` / `_clicked` / `_dismissed` | GitHub star card on the finish screen | `trigger` (`first_lesson`, `perfect`, `daily_goal`), `lessons`, `ask` |
| `app_store_clicked` | any "Get the iPhone app" link | `where`, `ios` |
| `sister_app_clicked` | the family app picker | `to` |
| `badge_earned`, `tab_viewed`, `goal_changed`, `setting_changed`, `progress_reset`, `huddle_opened` / `huddle_closed`, `copied_for_slack`, `github_star_clicked` | as named | |

Note: `steps` grows during a lesson, because missed questions are added again at the end.

## Numbers we watch

- **Activation:** `question_answered` per new visitor (first visit, not a bot).
- **First lesson:** `lesson_completed / lesson_started` for the first lesson.
- **Coming back:** lesson 2 starts per lesson 1 finish; people active on 2 or more days.
- **Habit:** `streak_extended`, `daily_goal_reached` per active person.

## Adding an event

1. Use `snake_case`, object first then verb in the past tense: `math_mock_finished`, not `finishMock`.
2. Reuse an existing event with a new property when the action is the same kind of thing.
3. Never send what the user typed, or anything that identifies them.
4. Add it to the table above in the same PR.
5. In the PR description, write the question this event answers.
