# ADR 0002: Maestro over Detox for E2E

## Context

The spec calls for E2E flows that gate merges via CI (`.github/workflows/e2e.yml`).
Detox and Maestro are the two realistic React Native E2E options.

## Decision

Maestro.

Detox requires building the app in a specific instrumented configuration
and pairs tightly with Jest as its test runner — this project has no
Jest suite at all (a deliberate personal-project scope decision, see root
README), so adopting Detox would mean introducing Jest solely to host
E2E specs, for a project that otherwise has no use for it. Maestro's
flows are plain YAML (`.maestro/*.yaml` in this repo) run by a standalone
CLI against a plain debug build — no test-runner dependency, no special
build configuration beyond a normal `assembleDebug`.

## Consequences

- Maestro's YAML flows are less expressive than Detox's full JS test API
  for complex assertions or custom native matchers. None of this
  project's 3 flows need that expressiveness.
- Neither tool's flows were actually executed in this portfolio pass —
  see the root README's verification-policy section. Detox vs. Maestro
  was decided on setup/dependency fit, not on which one I could get
  running in this sandbox (neither was).
