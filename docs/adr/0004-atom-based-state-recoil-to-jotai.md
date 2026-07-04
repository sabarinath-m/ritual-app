# ADR 0004: Atom-based state — Recoil, then Jotai after it broke on-device

## Context

This portfolio deliberately makes a different state-management call per
app rather than templating one choice five times (see each app's
README): Meridian uses its reactive database as the state layer,
Frameforge uses Redux Toolkit, Kinetiq uses plain Context+useReducer.
Ritual needed its own genuine fit: habits are independent, granular
pieces of state — the list screen toggles one habit's check-ins, the
stats screen derives streaks from each habit separately, neither needing
to know about the others — which is exactly the shape an atom model
fits, without a combined reducer mediating access to state that doesn't
actually interact.

## Original decision: Recoil

Recoil was the first choice — a single `habitsState` atom holding the
habit array, read/derived from independently by whichever screen needs
it.

## What happened

Installing it produced no dependency-resolution errors (Recoil's
peer dependency on React is a permissive `>=16.13.1`, last updated in
2023). Typecheck and lint were clean. It wasn't until actually running
the built APK on-device (see README §3 and §5 — this project's stated
verification policy is exactly "build success isn't proof, run it") that
`HabitListScreen` crashed on mount with:

```
TypeError: Cannot read property 'ReactCurrentDispatcher' of undefined
```

Recoil's internals reach directly into React's secret internal dispatcher
object to track hook state across its atom subscriptions — a technique
that worked against React 18's internal shape but breaks against React
19's restructured one. Recoil 0.7.7 (published 2023) predates React 19
entirely and has had no release since. The permissive peer-dependency
range doesn't reflect real compatibility; it just was never tightened
because the package stopped receiving releases.

## Revised decision: Jotai

Swapped to Jotai (`src/habits/state.ts`) — same atom-per-domain mental
model (`atom()`, `useAtom`/`useAtomValue`/`useSetAtom` map almost
1:1 onto Recoil's `atom()`/`useRecoilState`/`useRecoilValue`/`useSetRecoilState`),
actively maintained, confirmed working under React 19 by the same
on-device run that caught the original bug. No architectural change, no
component restructuring — the fix was a dependency swap plus updating
a handful of hook imports.

## Consequences

- This is the concrete version of a risk this ADR's first draft already
  named as hypothetical ("a production app placing a multi-year bet on
  Recoil today should weigh that against actively maintained
  alternatives") — it stopped being hypothetical the moment the app was
  actually run. Worth stating plainly: typecheck and lint passing is not
  the same claim as "this works," and this is the concrete example in
  this portfolio of that gap.
- No selectors/derived-atom caching is used yet (`calculateCurrentStreak`
  etc. run inline in render) — Jotai's derived atoms would be the next
  step if per-habit derived stats became a performance concern.
