# Ritual

A habit tracker. The app itself is deliberately simple — create/check-in/delete
habits, streaks, local reminders, a stats screen. **The actual deliverable
is the monorepo, CI/CD, and release infrastructure around it**: how would
you actually ship and maintain this in production, not just get a demo
running.

## Screenshots

Captured live on an Android emulator via `adb` tap/screenshot automation:

| | | |
|---|---|---|
| ![Empty home screen](docs/screenshots/01-home-empty.png) | ![New habit form](docs/screenshots/02-new-habit-form.png) | ![Checked in, streak badge shows 1](docs/screenshots/03-checked-in-streak.png) |
| 1. Empty state | 2. Creating a habit | 3. Checked in — real streak calculation, not a placeholder |

![Stats screen showing current/longest/completion](docs/screenshots/04-stats-screen.png)

4. Stats screen, gated behind the `statsScreenEnabled` feature flag — current streak, longest streak, and completion rate all computed live.

## 1. Problem

A habit tracker's feature set is a solved problem; it's not where a
senior engineer's judgment shows up. What does show up: how the repo is
organized as it grows past one app, whether CI actually blocks bad merges
or just runs and gets ignored, whether a release can be reproduced by
someone other than the person who shipped it last time, and what happens
when a third-party dependency breaks under a routine version bump. This
project is built to answer those questions, using the habit tracker as
the vehicle.

## 2. Architecture decisions

**Turborepo monorepo** (`docs/adr/0001-turborepo-over-nx.md`) — `apps/mobile`
(the RN app), `packages/ui` (shared, actually-used components), `packages/config-eslint`
and `packages/config-typescript` (shared configs both `apps/mobile` and
`packages/ui` extend from, not duplicate).

**Maestro over Detox** (`docs/adr/0002-maestro-over-detox.md`) — this
project has no Jest suite at all (personal-project scope decision), and
Detox is built around Jest as its test runner; Maestro's plain-YAML flows
(`.maestro/*.yaml`) need neither Jest nor a special instrumented build.

**Fastlane over EAS Build/Submit** (`docs/adr/0003-fastlane-over-eas.md`)
— this whole portfolio is bare React Native CLI, not Expo, so EAS's
managed-workflow-centric tooling is the wrong fit regardless of this
specific app's needs.

**Atom-based state (Jotai) for app state** (`docs/adr/0004-atom-based-state-recoil-to-jotai.md`)
— and this ADR is the most important one to actually read, because it's
not a clean decision-then-done story. See §3.

**A real shared `packages/ui`, not a scaffolded-and-unused one.** `Button`,
`StreakBadge`, and `HabitListItem` are imported and rendered by
`apps/mobile` — verify by grepping `@ritual/ui` in `apps/mobile/src/`.

## 3. What actually happened building this — the Recoil → Jotai story

Recoil was the original choice for state (`docs/adr/0004-atom-based-state-recoil-to-jotai.md`
has the full writeup). It installed cleanly, typechecked cleanly, linted
cleanly. It wasn't until the built APK actually ran on-device that
`HabitListScreen` crashed on mount:

```
TypeError: Cannot read property 'ReactCurrentDispatcher' of undefined
```

Recoil 0.7.7 — its last release, from 2023 — reaches into React's
internal secret dispatcher object directly to track hook state across
atom subscriptions, and React 19 restructured that internal. The
permissive `react: >=16.13.1` peer-dependency range never reflected real
compatibility; the package simply stopped receiving releases before
React 19 existed. Swapped to Jotai — same atom-per-domain mental model
(`atom()`, `useAtom`/`useAtomValue`/`useSetAtom` map almost 1:1 onto
Recoil's API), actively maintained, confirmed working by the same
on-device run that caught the bug.

This is the concrete example, in this portfolio, of why "typecheck and
lint pass" is not the same claim as "this works" — and it's exactly why
this project's verification policy (§5) insists on actually running the
built app rather than stopping at a green build.

Two more real bugs, both monorepo/Gradle plumbing rather than app logic,
both found by actually attempting the build rather than assuming a
standard RN CLI setup would just work in a workspace:

- **`settings.gradle`'s hardcoded `../node_modules/@react-native/gradle-plugin`
  path** doesn't survive npm workspaces hoisting that package to the
  monorepo root instead of `apps/mobile/node_modules`. Fixed by resolving
  it via `node -e require.resolve(...)` at Gradle-eval time, so it finds
  the package correctly regardless of where hoisting actually put it —
  see the comment in `apps/mobile/android/settings.gradle`.
- **The React Native Gradle plugin's `reactNativeDir`/`codegenDir`/`cliFile`
  defaults** are relative paths with the same standalone-app assumption,
  causing `ReactAndroid/gradle.properties (No such file or directory)`.
  Fixed the same way, in `apps/mobile/android/app/build.gradle`.

## 4. Trade-offs

- **Infrastructure over features, deliberately.** Edit-habit (rename) and
  habit reordering aren't implemented; delete (long-press) and stats are,
  because the point of this pass was proving the release/CI/monorepo
  machinery works, not maximizing app feature surface.
- **Fastlane's `internal` lane and the release/e2e GitHub Actions workflows
  are real but unexecuted** — see `docs/release-checklist.md` for exactly
  what a real deployment needs to add (signing credentials, a real Play
  Console key, branch protection enabled in repo settings) before they
  do anything beyond "the YAML is valid."
- **Maestro flows reference real `testID`s** (`habit-name-input`,
  `check-in-circle`) that exist in the actual components, but the flows
  themselves were never run against a real device/Maestro CLI in this
  pass — see §5.
- **Sentry DSN is intentionally empty**, not a fake value — `Sentry.init`
  is skipped entirely rather than called against a placeholder, so this
  never attempts a real network call.

## 5. What's verified vs. not

Verified directly, in this pass:

- `npx turbo run lint typecheck` — all 4 packages pass (1 benign inline-style
  lint warning in `packages/ui`, 0 errors).
- `./gradlew assembleDebug` from `apps/mobile/android` — `BUILD SUCCESSFUL`,
  after finding and fixing the two Gradle monorepo-hoisting bugs in §3.
- **Installed and driven on a real Android emulator via `adb`** — and
  this is where the Recoil crash was actually caught (§3). After the
  Jotai fix: full flow verified — create a habit → real notification
  permission prompt → habit appears in the list → check in → streak
  badge updates to "🔥 1" (real `calculateCurrentStreak` output, not a
  placeholder) → Stats screen shows Current: 1, Longest: 1, Completion:
  100%, all live-computed. No crashes in logcat attributable to this app
  across the whole flow. Screenshots above are from this exact run.
- Delete (long-press → confirm) was implemented and wired to
  `cancelHabitReminder`, matching what `.maestro/delete-habit.yaml`
  exercises, though the long-press gesture itself wasn't separately
  re-verified via `adb` in this pass (the tap-based create/check-in/stats
  flow was the priority given time).

Not verified:

- iOS build (by policy — this project verifies Android only, consistent
  with the rest of this portfolio).
- The Maestro flows (`.maestro/*.yaml`) and the `e2e.yml`/`release.yml`
  GitHub Actions workflows were never actually run — no Maestro CLI, no
  GitHub Actions runner, no signing credentials in this sandbox. They're
  real, valid artifacts, not run in anger yet. `docs/release-checklist.md`
  is explicit about what's still manual.
- Local reminder notifications actually firing at the scheduled time —
  verified that `notifee.createTriggerNotification` is called and the
  permission prompt appears and can be granted, not that a notification
  arrives at 9:00 the next day.

## 6. Project structure

```
apps/mobile/            The React Native app
  src/habits/            Types, streak math (pure functions), Jotai atom,
                         list screen, add-habit screen
  src/stats/             Stats screen (feature-flag gated)
  src/featureFlags/      Minimal self-rolled flag provider
  src/notifications/     notifee wrapper for local daily reminders
  android/fastlane/      Fastlane Fastfile (debug + internal lanes)
packages/ui/             Shared components: Button, StreakBadge, HabitListItem
packages/config-eslint/  Shared ESLint config
packages/config-typescript/  Shared tsconfig base + RN variant
.github/workflows/       ci.yml, e2e.yml, release.yml
.maestro/                E2E flow definitions (unrun — see §5)
.changeset/              Versioning config + one real changeset
docs/adr/                4 ADRs, including the Recoil->Jotai one (§3)
docs/release-checklist.md   What's automated vs. still-manual before shipping
```

## 7. Running it

Android only (see §5 for why):

```bash
npm install
cd apps/mobile
npx react-native run-android
```

Monorepo-wide checks:

```bash
npx turbo run lint typecheck
```
