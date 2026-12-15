# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

OneStopShop is a personal **Next.js / React / TypeScript** web app and PWA, installed on the
developer's iPhone Home Screen. Fitness tracking — strength training and bodyweight metrics, and
trends derived from historical data — is its first feature, not the whole product. Keep routes,
folders and shared code feature-agnostic unless something genuinely belongs to one feature.

- Hosting is a single **Cloudflare Worker** on the free plan, built with OpenNext.
- Persistence is **Cloudflare D1** (SQLite), reached **only** through the Worker's `DB` binding;
  locally it is the SQLite file Wrangler keeps under `.wrangler/state/`.
- Next.js also acts as the **BFF**: the browser calls the app's pages and `/api/*`, never Google
  or the database.
- Auth is **Google OAuth for identity only**, exchanged for the app's own signed 90-day session
  cookie. No Google token is kept anywhere.

The binding principles are in [constitution.md](docs/constitution.md) — Simplicity First
is non-negotiable. Cross-cutting architecture decisions are recorded in
[docs/architecture/](docs/architecture/).

## Project state

The application foundation exists: Next.js 16 App Router under `src/`, `/` redirecting to the
fitness home, design tokens plus a dark-mode re-declaration in `src/app/globals.css`, CSS Modules beside the
code that uses them, user-facing text in `src/lib/strings/`, and a typed `src/app/manifest.ts` with
icons and iOS metadata so the app installs to the Home Screen and launches in standalone mode.

Testing exists: Vitest for unit tests colocated as `src/**/*.test.ts(x)` (a `node` project for
`src/lib/`, `src/domain/`, `src/application/`, `src/infrastructure/`, `src/worker/` and `src/app/`, a `jsdom` project for components, and a `storage`
project for `*.storage.test.ts` files that run against an in-memory SQLite locally and against
Miniflare's D1 in CI, see [010](docs/architecture/010-storage-tests-in-memory.md)), Playwright for end-to-end
tests in `e2e/` that sign in by minting a session cookie, and a Playwright MCP browser configured in
`.mcp.json`.

Sign-in exists: `/sign-in`, the `/api/auth/*` route handlers, `src/application/auth/` (session
cookie, Google sign-in) and `src/infrastructure/config.ts`. The session cookie also carries the
owner's name from Google, which `src/lib/account-identity.ts` turns into initials. Every protected page calls `requireSession(path)`; there is no
Proxy, which OpenNext cannot run. `/` redirects to the fitness tracker at `/fitness-tracker`, the
app's first feature, whose home carries an initials button that opens the account panel with Sign
out. `wrangler.jsonc` configures the Worker
and the D1 binding. See
[004-hosting-and-persistence.md](docs/architecture/004-hosting-and-persistence.md).

The fitness tracker is built end to end. The domain is Drizzle ORM with a sixteen-table schema in
`src/infrastructure/db/schema.ts`, migrations generated into `src/infrastructure/db/migrations/`,
pure rules in `src/domain/`, and server-only operations in `src/application/fitness-tracker/` that
take a `Database` (the type from `src/infrastructure/db/client.ts`) as their first argument. Its screens are under `src/app/(features)/fitness-tracker/`: home with the daily weigh-in
and the active program card (block n of N, workouts finished in the current block, and an up next button that starts the suggested workout's session and opens it, like the Workout tab), a profile
with the bodyweight chart and the programs and exercises links, the active program and its current
block, the workout session, programs, program, workout and slot
editing, and the exercise catalog, where an exercise's muscles are marked on an anatomy chart
(`AnatomyChart`, seeded `body_parts`). Pages read through the operations in Server Components. Writes go
through JSON route handlers under `src/app/api/fitness/`, each a plain function in
`src/application/fitness-tracker/handlers/` wrapped by `fitnessRoute`, which each `route.ts` binds to
an HTTP method. Shared client pieces are in `src/app/(features)/fitness-tracker/_components/`, and all text is in `src/lib/strings/fitness.ts`. A
program has one cycle that only records where the user is (the current block and a pass counter), and
history lives in the set logs. An exercise slot is periodized, with its own scheme and last weights in each
block, or not, with one scheme whose last weights carry from block to block. Each exercise–body part
link is primary or secondary; taps on the exercise chart cycle off → primary → secondary → off. The
program screen shows a weekly volume estimate per body part for a chosen block — sets weighted 1 for
primary and 0.5 for secondary, optional exercises left out, coloured by fixed 10/20 bands — as a
read-only `AnatomyChart` with a legend. The chart takes highlights, an optional legend and
an optional label, and knows nothing about volume. Programs and exercises are created from a + link
to a name-only `…/new` page that then opens the edit page, as workouts are; program names are unique
per profile and workout names per program. An exercise can have variants (one per gym or
machine): the slot's selected variant and its weight sit on the planned sets, the other variants'
weights are parked in `planned_set_variant_weights`, and the variant is switched mid-session until a
set is logged. An exercise is created with a `Default` variant and always keeps at least one active
variant; variants can be renamed and carry an optional description, both edited in a centred
dialog on the exercise page. Every session card has an options link to the slot's page, which
shows the selected variant's description under the variant picker and stays open after a switch.
Deleting a program is a soft delete: its row stays as a
tombstone with its name and `deleted_at`, its plan is removed, and every program operation treats
it as not found. Planned sets keep last reps beside last weight, shown as `n/target` in the session's reps field, and a logged set updates them only when its reps reach 70% of the target, rounded up; every set needs a weight and each log snapshots the last weight and reps it was compared with (`domain/last-performance.ts`). A logged set's reps and weight can be corrected from its row while the session is
in progress: the log keeps its time, and the planned set's last weight and reps follow the correction. A
trigger keeps every other column, and every log of a finished session, immutable. The profile page has a bodyweight chart and the exercise page a chart with program
bands of each session's heaviest weight, or of its best estimated 1RM, built with Recharts from
`domain/progress-chart.ts`. The finished screen classifies the session into one of six achievement
categories (`domain/achievement.ts`, an exercise improved when any set beat its snapshot) and shows one of that category's stored affirmations, picked by
the session's position in its week, and falls back to the fixed lines. It never calls Gemini. The
affirmations come from a weekly job in a separate cron-only Worker, `onestopshop-jobs`, which asks
Gemini through the feature-agnostic client in `src/infrastructure/gemini/client.ts` and replaces the
`affirmations` table on success. Jobs are plain functions under
`src/application/<feature>/jobs/`, `src/worker/` holds the Cloudflare adapter and the schedule map,
and `jobs/` holds only the Worker's deploy configuration. See
[006-domain-persistence.md](docs/architecture/006-domain-persistence.md),
[007-cycle-as-container-and-bff.md](docs/architecture/007-cycle-as-container-and-bff.md),
[008-weekly-volume-estimate.md](docs/architecture/008-weekly-volume-estimate.md),
[009-exercise-variants.md](docs/architecture/009-exercise-variants.md),
[011-progress-charts.md](docs/architecture/011-progress-charts.md),
[012-every-exercise-has-a-variant.md](docs/architecture/012-every-exercise-has-a-variant.md),
[013-ai-affirmations.md](docs/architecture/013-ai-affirmations.md) (superseded),
[014-scheduled-jobs.md](docs/architecture/014-scheduled-jobs.md),
[015-weekly-affirmation-categories.md](docs/architecture/015-weekly-affirmation-categories.md),
[016-clean-architecture-layers.md](docs/architecture/016-clean-architecture-layers.md),
[017-editable-set-logs-in-progress.md](docs/architecture/017-editable-set-logs-in-progress.md),
[018-variant-descriptions.md](docs/architecture/018-variant-descriptions.md),
[019-home-and-profile.md](docs/architecture/019-home-and-profile.md) and
[020-last-reps-and-the-70-percent-rule.md](docs/architecture/020-last-reps-and-the-70-percent-rule.md).

Deployment is continuous: `.github/workflows/deploy.yml` runs the gate, the remote D1 migrations
and the OpenNext build and deploy, then deploys the jobs Worker, on every push to `main`. Merging
is deploying. There is no local
deploy script, because OpenNext bundles every `.env*` file into the Worker. See
[005-continuous-deployment.md](docs/architecture/005-continuous-deployment.md). Every pull request
into `main` runs `.github/workflows/check.yml`, the same gate with the storage tests on Miniflare's
D1, and a red check blocks the merge.

Not built yet: views of past passes, workouts and sessions, `src/components/`, and end-to-end tests
in CI. Those are created when they have a real occupant, not before.

## Commands

    pwsh -NoProfile -File scripts/check.ps1        # format + lint + typecheck + jobs bundle + unit tests
    pwsh -NoProfile -File scripts/check.ps1 -Fix   # fix what can be fixed, then report

Exit codes: `0` passed or nothing to check, `1` issues found, `2` the check could not run.

**Finish every code change with `scripts/check.ps1` exiting 0.**

Development is test-driven: a Vitest red-green-refactor inner loop, and one Playwright acceptance
test per feature written first. See
[003-development-workflow.md](docs/architecture/003-development-workflow.md).

`next lint` no longer exists in Next 16; ESLint runs through `scripts/lint.ps1` or `npm run lint`.

Requires Node.js >= 22.12 and PowerShell 7 (`pwsh`); run `npm install` first, and
`npm run e2e:install` before the first end-to-end run.

Detail lives in skills rather than here, so it loads only when it is needed:

- **check** — every script, switch, exit code and output shape.
- **run-app** — running, building and LAN-exposing the app, and iPhone Safari testing.
- **test** — choosing between Vitest, Playwright and the browser MCP.
- **create-pr** — `/create-pr`: the gate, end-to-end tests and Worker limits, then commit, push and
  open the PR.

Process skills from plugins such as Superpowers defer to this file. Wherever one says to run the
tests, the test command, the linter or the build, use this repo's own skills instead of guessing a
command — `npm test` alone is only Vitest:

- Verifying work, finishing a task or a plan step, or checking a worktree baseline → the **check**
  skill, which must exit 0.
- Writing or running a test, including test-driven red-green steps → the **test** skill.
- Seeing a change in a real browser → the **run-app** skill.

## Folder structure

Read [016-clean-architecture-layers.md](docs/architecture/016-clean-architecture-layers.md) before
adding code. `src/` holds six layers and nothing else:

```text
src/
  app/              Frontend client: feature screens in the (features) route group, api/ route shells, app shell
  application/      BFF: operations, route handlers, request context, auth, jobs (feature-sliced)
  worker/           Cron adapter of the onestopshop-jobs Worker
  domain/           Pure rules (flat)
  infrastructure/   Drizzle schema and migrations, database client, config, Gemini client (flat)
  lib/              User-facing strings and small generic utilities
```

Dependency rules, enforced by ESLint:

- `app` imports `application`, `domain` and `lib`, never `infrastructure` or `worker`.
- `application` orchestrates `domain` and `infrastructure`, may use Next's server APIs, never imports
  `app` or `worker`.
- `infrastructure` and `worker` never import `next`, `react`, `server-only` or `@opennextjs`;
  `infrastructure` imports no entry point or `application`.
- `domain` imports only `domain`. `lib` imports no other layer.

A new layer needs a decision record and a change to `scripts/check-structure.mjs`. Operations still
take a `Database` first argument; there are no ports.

## Guidelines

Read these before writing code. They are enforced by ESLint where enforceable. The tooling
reference that used to sit at `02` is now the `check` skill.

- [01-general-guidelines.md](docs/01-general-guidelines.md) — no comments, no inline CSS, no bare
  strings in markup.
- [03-typescript.md](docs/03-typescript.md) — strictness, no `any`, naming, module boundaries.
- [04-react-and-nextjs.md](docs/04-react-and-nextjs.md) — Server vs Client Components, data access,
  route handlers, folder structure.
- [05-styling-and-strings.md](docs/05-styling-and-strings.md) — CSS Modules, design tokens, string
  constants.

Two rules deserve emphasis because they are unusual and are hard errors:

- **Never add comments.** Encode intent in names and structure instead.
- **Never put a bare string in JSX.** `react/jsx-no-literals` rejects `<h1>Workouts</h1>` and
  `<h1>{'Workouts'}</h1>`; text comes from a constants module. Props are exempt.

"Never add comments" is not enforceable by any off-the-shelf ESLint rule, and neither is the
two-step creation flow in [04-react-and-nextjs.md](docs/04-react-and-nextjs.md) (a + link to a
name-only `…/new` page, then the edit page). Those are the guidelines a review has to catch by
reading.

## Working in this repo

- Check what exists before assuming structure — most of the app is still unwritten.
- New architecture or hosting decisions belong in `docs/architecture/`, and any stack change must
  also be reflected in the constitution.
- Don't add a dependency, abstraction or service without a concrete present need.
- `src/app/(features)/fitness-tracker/ActiveProgramCard.tsx` with its CSS Module and
  `src/lib/strings/fitness.ts` is the worked example of the conventions stack — Server Component,
  CSS Module, design tokens, no bare strings.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
