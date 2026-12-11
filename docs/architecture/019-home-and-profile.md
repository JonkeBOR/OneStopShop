# 019. Home shows what to do today, Profile holds the rest

- Status: Accepted
- Date: 2026-12-11

## Context

The fitness home held the weigh-in, a bodyweight chart, the active program card and the Programs and
Exercises links, and the tab bar had three icon-only tabs: Home, Current block and Next workout.
The chart and the links are used less often than the weigh-in and the program, and the Current
block tab was rarely used, since the same view is reached from the program card.

## Decision

- Home holds the header, the weigh-in row and the active program card, and nothing else. The card is
  one link to the Active program view. It shows the program name, "Block n of N" with the block's
  label, the workouts finished in the current block of the current pass over the workout count as
  a progress bar, and an "Up next" box with the suggested workout. Without an active program the
  same panel says so and links to Programs. Everything it shows comes from `TrainingOverview`.
- Profile (`/fitness-tracker/profile`) holds the bodyweight chart, with its range in `?range=`, and
  the Programs and Exercises links. It is a tab, so it has no back link. The back links on
  Programs and Exercises lead to it. Their addresses are unchanged.
- The tab bar has three tabs, each with a label under its icon: Home, Profile and Workout. Workout
  keeps its behaviour, opening the suggested session and falling back to the current block.
- The highlighted tab follows where a screen is reached from: Profile on `/fitness-tracker/profile`
  and everything under `/fitness-tracker/programs` and `/fitness-tracker/exercises`, Workout on
  sessions, and Home everywhere else, including the Active program and Current block views and the
  Workout tab's fallback to the current block.
- The progress bar is a native `<progress>` styled through its pseudo-elements, because the fill
  width is data and inline styles are not allowed. `--color-progress-track` is its empty part.

## Consequences

- Reaching Programs or Exercises takes one more tap than before: the Profile tab, then the link.
- A "this week" stats row under the card is left for later.
