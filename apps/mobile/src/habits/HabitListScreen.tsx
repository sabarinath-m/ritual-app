import React from 'react';
import {View, Text, FlatList, StyleSheet, Alert} from 'react-native';
import {useAtom} from 'jotai';
import {HabitListItem, Button} from '@ritual/ui';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {habitsState} from './state';
import {calculateCurrentStreak, todayISO} from './streak';
import {cancelHabitReminder} from '../notifications/reminders';
import {useFeatureFlag} from '../featureFlags/FeatureFlagProvider';
import {RootStackParamList} from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'HabitList'>;

export default function HabitListScreen({navigation}: Props) {
  const [habits, setHabits] = useAtom(habitsState);
  const statsEnabled = useFeatureFlag('statsScreenEnabled');
  const today = todayISO();

  const toggleCheckIn = (habitId: string) => {
    setHabits(prev =>
      prev.map(habit => {
        if (habit.id !== habitId) {
          return habit;
        }
        const checkedInToday = habit.checkIns.includes(today);
        return {
          ...habit,
          checkIns: checkedInToday
            ? habit.checkIns.filter(date => date !== today)
            : [...habit.checkIns, today],
        };
      }),
    );
  };

  const deleteHabit = (habitId: string, habitName: string) => {
    Alert.alert('Delete habit', `Delete "${habitName}"? This can't be undone.`, [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setHabits(prev => prev.filter(h => h.id !== habitId));
          cancelHabitReminder(habitId);
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={habits}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({item}) => (
          <HabitListItem
            name={item.name}
            streak={calculateCurrentStreak(item.checkIns, today)}
            checkedInToday={item.checkIns.includes(today)}
            onToggleCheckIn={() => toggleCheckIn(item.id)}
            onLongPress={() => deleteHabit(item.id, item.name)}
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>No habits yet. Add one below.</Text>}
      />
      <View style={styles.footer}>
        {statsEnabled && (
          <Button
            label="View stats"
            variant="secondary"
            onPress={() => navigation.navigate('Stats')}
            style={styles.footerButton}
          />
        )}
        <Button
          label="+ Add habit"
          onPress={() => navigation.navigate('AddHabit')}
          style={styles.footerButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  list: {padding: 16},
  empty: {textAlign: 'center', color: '#999', marginTop: 60},
  footer: {padding: 16, gap: 10},
  footerButton: {width: '100%'},
});
