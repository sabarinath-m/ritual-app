import React, {createContext, useContext, ReactNode} from 'react';

/**
 * A minimal, real, self-rolled remote-config seam — not a PostHog/Unleash
 * integration, but shaped so swapping one in later means changing this
 * one file, not every call site. `DEFAULT_FLAGS` stands in for what would
 * otherwise be a config fetched at app startup; the typed
 * `useFeatureFlag` hook is what every call site actually depends on, and
 * it wouldn't need to change when the backing source does.
 */
export interface FeatureFlags {
  statsScreenEnabled: boolean;
}

const DEFAULT_FLAGS: FeatureFlags = {
  statsScreenEnabled: true,
};

const FeatureFlagsContext = createContext<FeatureFlags>(DEFAULT_FLAGS);

export function FeatureFlagProvider({
  children,
  overrides,
}: {
  children: ReactNode;
  overrides?: Partial<FeatureFlags>;
}) {
  const flags: FeatureFlags = {...DEFAULT_FLAGS, ...overrides};
  return <FeatureFlagsContext.Provider value={flags}>{children}</FeatureFlagsContext.Provider>;
}

export function useFeatureFlag<K extends keyof FeatureFlags>(key: K): FeatureFlags[K] {
  return useContext(FeatureFlagsContext)[key];
}
