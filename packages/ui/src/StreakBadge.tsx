import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

interface Props {
  streak: number;
}

export function StreakBadge({streak}: Props) {
  const isActive = streak > 0;
  return (
    <View style={[styles.badge, isActive && styles.badgeActive]}>
      <Text style={styles.emoji}>{isActive ? '🔥' : '·'}</Text>
      <Text style={[styles.count, isActive && styles.countActive]}>{streak}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: '#f1f1f1',
  },
  badgeActive: {backgroundColor: '#fff2e0'},
  emoji: {fontSize: 13, marginRight: 4},
  count: {fontWeight: '700', color: '#888', fontSize: 13},
  countActive: {color: '#c2410c'},
});
