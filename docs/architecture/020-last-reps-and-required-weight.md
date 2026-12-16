# 020. Last reps travel with last weight, and a weight is required

- Status: Accepted
- Date: 2026-12-16

## Context

A planned set kept only its last weight. A set done as 60 kg × 8 against a programmed 10 was
logged as 55 kg × 10 to fit the plan, so the real attempt was lost and the next session showed no
sign of it. The reps field was prefilled with the target, so it said nothing about last time.

## Decision

### Last reps sit beside last weight

`planned_sets` and `planned_set_variant_weights` gain a nullable `last_reps`. It follows the last
weight everywhere it travels: carried into a new block for a non-periodized slot, kept per block
for a periodized one, cleared when a slot becomes periodized or its exercise is replaced, parked and
restored on a variant switch. Migration `0018` adds the columns; `0019` backfills them from the
latest log at the same weight, set number and variant (same block for a periodized slot).

### The last log always wins

A logged set writes its weight and reps as the planned set's last weight and last reps, with the
scope last weight already had. A correction ([017](017-editable-set-logs-in-progress.md)) writes
the corrected weight and reps the same way. No rule decides whether a log counts.

### The reps field reads last reps over the target

The session screen prefills the reps field with last reps (the target when there are none) and
shows a fixed muted `/target` after it. The number is `--color-warning` below the target,
`--color-success` above it and plain at it, following the field's current value.

### A weight is required

Logging or correcting a set without a weight is refused in the domain as `invalid-weight`, and the
row shows the existing inline error. An empty field with a suggested weight still logs the
suggestion. A weight of 0 stays invalid, so bodyweight exercises need a nominal weight until they
get their own feature. Logs already stored without a weight stay.

## Consequences

- The finished screen and the exercise progress chart do not change. A heavy low-rep attempt now
  shows as the session's heaviest weight.
- `set_logs` and its triggers do not change.

## Alternatives rejected

- A 70%-of-target rule deciding whether a log replaces the suggestion, with a snapshot of the last
  values on each set log and a per-set improvement check on the finished screen: too much logic for
  the problem.
- Comparing total volume (reps × weight) for the finished screen: it calls a session with more
  weight on a set but fewer total reps not improved.
