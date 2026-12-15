# 020. Last reps travel with last weight, and a 70% rule decides what updates them

- Status: Accepted
- Date: 2026-12-15

## Context

A planned set kept only its last weight, and every logged set overwrote it. A set that missed its
target reps at a heavier weight, or was logged lighter to match the plan, then changed the next
session's suggestion without saying how many reps had been done. The finished screen compared
each exercise's best estimated 1RM with the previous session, which ignored whether the plan's
reps were met and could not see progress made by doing more reps at the same weight.

## Decision

### Last reps sit beside last weight

`planned_sets` and `planned_set_variant_weights` gain `last_reps`. It follows the last weight
everywhere it travels: a new block, a periodization change, a variant switch, a replaced exercise.
Migration `0019` backfills it from the latest log at the same weight, set number and variant,
copying that log's reps without applying the threshold.

### Only a set that reaches 70% of its target updates them

`domain/last-performance.ts` decides. A logged set replaces the planned set's last weight and last
reps when there was no last weight, or when its reps are at least the target reps times 0.7,
rounded up. Below that, the set is logged as it happened and the planned set is left alone, at any
weight. A weight is required on every logged set.

### Each log keeps a snapshot of what it was compared with

`set_logs` gains `previous_last_weight_grams` and `previous_last_reps`, copied from the planned
set when the set is logged, and both are protected by `set_logs_no_update`. A correction re-runs
the rule against that snapshot, which amends [017](017-editable-set-logs-in-progress.md): the
corrected values replace the last weight only when they pass the rule, and restore the snapshot
otherwise. A log from before the migration has no snapshot, so its correction takes the corrected
values.

### The finished screen judges set by set

A set is improved when it matches its snapshot's weight with more reps than the snapshot's last
reps, or is heavier with reps at or above the threshold. An exercise improved when any of its sets
did. The progress chart and its 12-rep 1RM cutoff are unchanged.

### The reps field shows last reps over the target

The session's reps field is prefilled with the last reps and shows `/target` after it, amber below
the target and green above it. With no last reps it is prefilled with the target.

## Alternatives rejected

- **An Epley break-even threshold.** Its threshold moves with the size of the weight jump, it asks
  whether the lifter is stronger rather than whether the set was close enough to the programmed
  work, it is unreliable for light isolation lifts and it is undefined above 12 reps.
- **Compare the finished session with the previous session's raw logs.** It cannot tell a set that
  was held back by the rule from one that moved the plan.
- **Make bodyweight exercises weightless.** There is no such exercise type, so a weight is
  required.

## Consequences

- A column added to `set_logs` later must be added to `set_logs_no_update`'s column list.
- `getPreviousBests` and the best-1RM comparison are gone; the finished screen needs no history
  query.
