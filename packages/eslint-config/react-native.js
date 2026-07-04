// Shared ESLint config: every app/package in this monorepo extends this
// one file instead of duplicating '@react-native' per-project the way
// the plain RN CLI template does it. House rule customizations go here.
module.exports = {
  root: true,
  extends: ['@react-native'],
};
