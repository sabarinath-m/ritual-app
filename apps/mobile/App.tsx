/**
 * Ritual — a deliberately simple habit tracker. The infrastructure
 * around it, not the app itself, is the point (see README).
 * @format
 */

import React from 'react';
import {StatusBar, useColorScheme} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import * as Sentry from '@sentry/react-native';
import {FeatureFlagProvider} from './src/featureFlags/FeatureFlagProvider';
import RootNavigator from './src/navigation/RootNavigator';

// DSN is deliberately empty, not a real project's key — see README.
// Sentry.init is skipped entirely rather than called with a fake value,
// so this never attempts a real network call. A real deployment would
// inject this via react-native-config or a build-time define, not a
// literal here.
const SENTRY_DSN = '';
if (SENTRY_DSN) {
  Sentry.init({dsn: SENTRY_DSN, tracesSampleRate: 1.0});
}

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <FeatureFlagProvider>
        <RootNavigator />
      </FeatureFlagProvider>
    </SafeAreaProvider>
  );
}

export default Sentry.wrap(App);
