# 016. Clean-architecture layers

- Status: Accepted
- Date: 2026-12-10

## Context

The code was grouped by feature: `src/features/fitness-tracker/` held its own `domain/`, `server/`,
`components/` and `jobs/`, and `src/lib/server/` held configuration, the session cookie, Google
sign-in and the database clients. That made sense while OneStopShop was a shell for several features.
The app is now dedicated to the fitness tracker, and the sibling project PropFirmWikiApp already
uses a layered structure the developer prefers. Its `server/` folder mixed Drizzle queries,
orchestration and HTTP plumbing, so nothing told a reader which of them a file was.

## Decision

Six layers under `src/`, and nothing else:

```text
src/
  app/             Frontend client: pages, layouts, components, thin route shells
    (features)/                    Route group, not in the URL: feature screens
      fitness-tracker/             Screens and their _components/
      sign-in/                     Sign-in screen
    api/                           Thin route.ts shells that bind HTTP methods to handlers
  application/     BFF: orchestrates domain and infrastructure
    fitness-tracker/               Operations, route handlers, request context, jobs
    auth/                          Session cookie and Google sign-in
    database.ts                    getDatabase(), bound to the Worker through OpenNext
  worker/          Cron adapter of the onestopshop-jobs Worker
  domain/          Pure business rules, flat
  infrastructure/  Technical detail, flat
    db/                            Schema, migrations, client, mapping, batch helpers, test harness
    config.ts                      Environment variables
    gemini/                        Gemini client
  lib/             User-facing strings and small generic utilities
```

`app` and `application` are sliced by feature; `domain` and `infrastructure` are not. Feature screens live in the `(features)` route group, which Next keeps out of the URL, so `/fitness-tracker` and `/sign-in` are unchanged. `api/` and the app shell stay at the root of `app`.

### What each layer is

- **`app` is the frontend client.** Pages and layouts read through `application` and render. Every
  `route.ts` is a shell that binds a function from `application` to an HTTP method.
- **`application` is the BFF.** A route handler, a page, a future API layer or a job enters here.
  It orchestrates `domain` and `infrastructure` and may use Next's server APIs (`next/headers`,
  `next/server`, `next/navigation`) and `@opennextjs/cloudflare`. Operations still take a `Database`
  as their first argument; there are no ports and no dependency injection.
- **`worker` is the cron adapter.** It builds the database and the Gemini generator and calls the
  job functions in `application`.
- **`domain`** holds the rules and imports only itself.
- **`infrastructure`** holds Drizzle, the schema, the migrations and the Gemini client. The worker
  bundles it, so it never imports `next`, `react`, `server-only` or `@opennextjs`.
- **`lib`** imports no other layer. The code-to-message lookup for error codes lives in
  `application/fitness-tracker/error-messages.ts` for that reason, so that `lib/strings/fitness.ts`
  does not import `domain`.

### Dependency rules

```text
app ───────► application ───► domain
                  │
                  └─────────► infrastructure ───► domain
worker ────► application, infrastructure, domain
```

- `domain` imports only `domain`: no `lib`, no framework, no `drizzle-orm`.
- `application` never imports `app` or `worker`.
- `infrastructure` never imports `application`, `app` or `worker`, and never `next`, `react`,
  `server-only` or `@opennextjs`.
- `app` never imports `infrastructure` or `worker`. This is the rule the structure exists for.
- `worker` never imports `app`, `next`, `react`, `server-only` or `@opennextjs`.
- `lib` imports no other layer.

Two database modules stay apart: `infrastructure/db/client.ts` builds a Drizzle client from a
binding and owns the `Database` type; `application/database.ts` finds the binding through OpenNext.
Operations import only the type, which keeps OpenNext out of the worker bundle.

### Where things live outside `src/`

- `jobs/` holds only the deploy configuration of the cron Worker (`wrangler.jsonc`, `.dev.vars`);
  its `main` points at `src/worker/worker.ts`. See [014](014-scheduled-jobs.md).
- `e2e/` and `scripts/` hold tests and tooling. Root configuration files stay at the root.

### Enforcement

- `eslint.config.mjs` has one `no-restricted-imports` block per layer, matching alias and relative
  imports. Every message points back to this record.
- `scripts/check-structure.mjs`, run by `scripts/lint.ps1` after ESLint, fails when `src/` holds
  anything but the six layers or when TypeScript lives outside `src/`, apart from root
  configuration, `scripts/` and `e2e/`.
- `scripts/jobs-bundle.ps1` fails if `next` or `@opennextjs` reaches the jobs Worker bundle.

### No new layers

The six layers are fixed. Adding one needs a new decision record and a change to
`scripts/check-structure.mjs`.

## Consequences

- A reader can tell what a file is from its folder, and the browser-facing code cannot reach the
  database by accident.
- The jobs Worker and the website share `domain`, `infrastructure` and the operations in
  `application`.
- Migrations moved to `src/infrastructure/db/migrations/`. `drizzle.config.ts`, `wrangler.jsonc`
  (`migrations_dir`) and the storage-test harness read them from there.
- `application` is allowed to use Next, so it is not portable to another host as it stands. The
  boundary that matters, `infrastructure` and `worker` staying free of Next, is enforced.
- Moving a feature's code now means touching three layers.
