import React from 'react';
import {View, Text, FlatList, StyleSheet} from 'react-native';
import {useAtomValue} from 'jotai';
import {habitsState} from '../habits/state';
import {calculateCurrentStreak, calculateLongestStreak, calculateCompletionRate} from '../habits/streak';

/**
 * Gated behind the "statsScreenEnabled" feature flag (see
 * FeatureFlagProvider.tsx and HabitListScreen.tsx) — this is the
 * real feature demonstrating the flag actually does something, not just
 * a namedropped concept.
 */
export default function StatsScreen() {
  const habits = useAtomValue(habitsState);

  return (
    <FlatList
      data={habits}
      keyExtractor={item => item.id}
      contentContainerStyle={styles.container}
      ListEmptyComponent={<Text style={styles.empty}>No habits to show stats for yet.</Text>}
      renderItem={({item}) => {
        const currentStreak = calculateCurrentStreak(item.checkIns);
        const longestStreak = calculateLongestStreak(item.checkIns);
        const createdAtISO = new Date(item.createdAt).toISOString().slice(0, 10);
        const completionRate = calculateCompletionRate(item.checkIns, createdAtISO);

        return (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <View style={styles.statsRow}>
              <Stat label="Current" value={currentStreak} />
              <Stat label="Longest" value={longestStreak} />
              <Stat label="Completion" value={`${Math.round(completionRate * 100)}%`} />
            </View>
          </View>
        );
      }}
    />
  );
}

function Stat({label, value}: {label: string; value: number | string}) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {padding: 16},
  empty: {textAlign: 'center', color: '#999', marginTop: 60},
  card: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
  },
  name: {fontSize: 16, fontWeight: '700', marginBottom: 12},
  statsRow: {flexDirection: 'row', justifyContent: 'space-between'},
  stat: {alignItems: 'center'},
  statValue: {fontSize: 22, fontWeight: '800', color: '#2563eb'},
  statLabel: {fontSize: 11, color: '#888', textTransform: 'uppercase'},
});
