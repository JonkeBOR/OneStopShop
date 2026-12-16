# 017. Logged sets are editable while their session is in progress

- Status: Accepted, amended by [020](020-last-reps-and-required-weight.md): a correction also writes last reps and needs a weight
- Date: 2026-12-11

## Context

[006](006-domain-persistence.md) made `set_logs` immutable: triggers abort every `UPDATE` and
`DELETE`, so logged history cannot be rewritten, not even by a bug or a one-off query. During a
workout, though, a set is sometimes logged with a typo in its weight or reps. The only way to
correct it was to live with it, and the wrong weight then became the planned set's last weight
and the next session's suggestion.

## Decision

### Reps and weight of an in-progress session's log can change

Migration `0015_editable_set_logs.sql` replaces the update trigger with two:

- `set_logs_no_update` aborts an update of any column except `reps` and `weight_grams`. It names
  the columns it protects (`BEFORE UPDATE OF …`).
- `set_logs_edit_in_progress_only` aborts an update of `reps` or `weight_grams` unless the log's
  `workout_sessions` row is `in_progress`.

`set_logs_no_delete` is unchanged. Logs of a finished session stay fully immutable.

### A correction replaces the values in place

`editSetLog` updates the same row, so the log keeps its `id`, `performed_at`, variant and context.
In the same batch it sets `planned_sets.last_weight_grams` to the corrected weight with the rule
`logSet` uses: only that planned set when the slot is periodized, and that set number in every
block when it is not. No edit trail or "edited at" column is kept: the corrections are typos fixed
during the workout, not history worth recording.

The route is `PATCH /api/fitness/sessions/[id]/sets/[setLogId]`. On the session screen a logged
row keeps its weight and reps in fields, and its check turns into a save button once a value
differs from the log.

## Alternatives rejected

- **Drop the update trigger and enforce the rules in code.** History would lose its database
  protection.
- **Append a correction row that supersedes the original.** History, progress charts,
  achievements and the volume estimate would all have to skip superseded rows, which is too much
  for a typo fix.

## Consequences

- A column added to `set_logs` later must be added to `set_logs_no_update`'s column list, or it
  becomes editable.
- `harness.storage.test.ts` lists the three triggers, and `history.storage.test.ts` proves which
  updates each one allows.
