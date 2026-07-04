# Release checklist

What's already automated (or ready to be, once pushed to a real GitHub
repo) vs. what needs a manual one-time setup step.

## Already committed / automated

- [x] `.github/workflows/ci.yml` — lint + typecheck on every PR
- [x] `.github/workflows/e2e.yml` — Maestro flows against a built debug APK
- [x] `.github/workflows/release.yml` — Fastlane build + Play Store upload on merge to `main`
- [x] `apps/mobile/android/fastlane/Fastfile` — `debug` and `internal` lanes
- [x] Changesets configured (`.changeset/config.json`), one changeset committed

## Manual steps a real deployment needs before these actually gate/ship anything

- [ ] **Enable branch protection** on `main` in GitHub repo settings,
      requiring the `CI` and `E2E (Maestro)` checks to pass before merge.
      This is a repo-settings action, not something committable in code —
      the workflows above run regardless, but nothing stops a merge
      without this being turned on explicitly.
- [ ] **Add repo secrets** for `release.yml` / the Fastlane `internal` lane:
      `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`,
      `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`, `PLAY_STORE_JSON_KEY`
      (a Play Console service-account key with release-manager permissions).
- [ ] **Generate a real release keystore** — the committed
      `android/app/debug.keystore` is the standard RN CLI debug-only key
      and must never be used for a real release build.
- [ ] **Set a real Sentry DSN** — `App.tsx` currently leaves `SENTRY_DSN`
      empty on purpose, which skips `Sentry.init` entirely rather than
      calling it with a fake value. A real deployment injects this via
      `react-native-config` or a CI-time build define, not a literal.
- [ ] **Run `npm run changeset`** as part of the normal PR workflow going
      forward for any user-facing change, so `changeset version` has
      something to consume before a real release.
