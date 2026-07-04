# ADR 0003: Fastlane over EAS Build/Submit

## Context

The original spec's default recommendation was EAS Build + EAS Submit,
with an explicit fallback to Fastlane for bare React Native CLI projects.

## Decision

Fastlane (`apps/mobile/android/fastlane/Fastfile`).

This whole portfolio's tooling decision was bare React Native CLI, not
Expo (see each app's README) — the sync engine, native camera/pose
pipelines, and OpenCV/ML Kit integrations in the sibling apps all depend
on writing native module code directly, which is a materially worse fit
for Expo's managed-workflow model. EAS Build/Submit is built around the
Expo toolchain; Fastlane has no opinion about Expo vs. bare and is the
standard choice either way.

## Consequences

- Fastlane's lanes (`fastlane/Fastfile`) need real signing credentials
  (`ANDROID_KEYSTORE_*` env vars, a Play Console service-account JSON
  key) to actually run `internal` — none of which exist for a portfolio
  project. `release.yml` documents exactly which repo secrets a real
  deployment would add. The `debug` lane runs a plain `assembleDebug`
  and needs nothing beyond what this project's local verification
  already exercises.
- No EAS's hosted build infrastructure — release builds need a CI runner
  with a full Android SDK (and, for iOS, a macOS runner with Xcode),
  which is more setup than EAS's "just works" hosted builds but avoids
  being locked into Expo's build service.
