# 018. Variants carry a description, read from the slot's page

- Status: Accepted
- Date: 2026-12-11
- Amends: [009](009-exercise-variants.md)

## Context

A variant is usually one machine at one gym. Each needs its own notes: how to set the machine up
(seat notch, pad position) and how to perform the exercise on it. Those notes are read mid-workout,
standing at the machine. [009](009-exercise-variants.md) gave a variant only a name, put the
picker on the slot's page and returned to the session after a switch, which is the moment the new
machine's notes are needed. Its options link also showed only when an exercise had two or more
variants, and most exercises have only `Default`.

## Decision

- `exercise_variants.description` is a nullable text column. `parseVariantDescription` in
  `domain/variant.ts` trims it at both ends, keeps inner line breaks, stores an empty result as
  `null` and refuses more than 2,000 characters with `description-too-long` (HTTP 400). It is plain
  text, shown with its line breaks.
- `POST /api/fitness/exercises/[id]/variants` and `PATCH …/variants/[variantId]` take
  `{ name, description? }`. A PATCH without the `description` key leaves the description unchanged,
  so a page opened before a deploy keeps working. `renameVariant` became `updateVariant`.
- Variants are created and edited in a dialog (`VariantDialog`, a native `<dialog>`) on the
  exercise page: a + button beside the Variants heading, and an edit button on each row. The
  inline add form and the rename-on-blur field are gone. The dialog is centred on the screen, with
  the tab bar dimmed behind it but not clickable, keeps a fixed size and scrolls its fields; a
  backdrop tap does not close it, so a stray tap cannot discard a description.
- Every session card has the options link. The slot's page shows one panel (`Exercise variant`,
  the picker; `Description`, the chosen variant's description) with the design's usual panel
  styling. The description sits in a read-only, field-styled box, at a larger reading size, with
  its line breaks kept; a variant without one shows a placeholder line instead. Both show also
  when the picker is locked. With a single variant the picker is shown disabled. Choosing a
  variant switches it as before but the page stays open and refreshes; the back link returns to
  the session.

## Consequences

- A small child item of an edit page may be created in a centred dialog instead of on a `…/new`
  page; see [04-react-and-nextjs.md](../04-react-and-nextjs.md).
- `ExerciseVariant` and `RecordedVariant` carry `description`, so history and progress views see
  it too, though none shows it.
- The session card shows the muted variant name only when there is a choice, while the options
  link shows always.
