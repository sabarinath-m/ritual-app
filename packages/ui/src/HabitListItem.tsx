import React from 'react';
import {Text, TouchableOpacity, StyleSheet} from 'react-native';
import {StreakBadge} from './StreakBadge';

interface Props {
  name: string;
  streak: number;
  checkedInToday: boolean;
  onToggleCheckIn: () => void;
  onPress?: () => void;
  onLongPress?: () => void;
}

export function HabitListItem({
  name,
  streak,
  checkedInToday,
  onToggleCheckIn,
  onPress,
  onLongPress,
}: Props) {
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={!onPress && !onLongPress}>
      <TouchableOpacity
        testID="check-in-circle"
        style={[styles.checkCircle, checkedInToday && styles.checkCircleDone]}
        onPress={onToggleCheckIn}
        accessibilityRole="checkbox"
        accessibilityState={{checked: checkedInToday}}>
        {checkedInToday && <Text style={styles.checkmark}>✓</Text>}
      </TouchableOpacity>
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>
      <StreakBadge streak={streak} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', paddingVertical: 12},
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#ccc',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkCircleDone: {backgroundColor: '#16a34a', borderColor: '#16a34a'},
  checkmark: {color: '#fff', fontWeight: '800'},
  name: {flex: 1, fontSize: 16, fontWeight: '600', marginRight: 8},
});
