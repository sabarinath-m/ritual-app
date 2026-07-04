import React, {useState} from 'react';
import {View, TextInput, StyleSheet, Text} from 'react-native';
import {useSetAtom} from 'jotai';
import {Button} from '@ritual/ui';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {habitsState} from './state';
import {generateHabitId} from './id';
import {requestNotificationPermission, scheduleHabitReminder} from '../notifications/reminders';
import {RootStackParamList} from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'AddHabit'>;

const DEFAULT_REMINDER_HOUR = 9;

export default function AddHabitScreen({navigation}: Props) {
  const setHabits = useSetAtom(habitsState);
  const [name, setName] = useState('');

  const save = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }
    const id = generateHabitId();
    setHabits(prev => [...prev, {id, name: trimmed, createdAt: Date.now(), checkIns: []}]);

    const granted = await requestNotificationPermission();
    if (granted) {
      await scheduleHabitReminder(id, trimmed, DEFAULT_REMINDER_HOUR, 0);
    }

    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Habit name</Text>
      <TextInput
        testID="habit-name-input"
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="e.g. Read for 20 minutes"
        autoFocus
      />
      <Text style={styles.hint}>
        A daily reminder at {DEFAULT_REMINDER_HOUR}:00 will be scheduled automatically.
      </Text>
      <Button label="Save habit" onPress={save} disabled={!name.trim()} style={styles.saveButton} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff', padding: 24},
  label: {fontSize: 14, fontWeight: '600', marginBottom: 8},
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 8,
  },
  hint: {fontSize: 12, color: '#888', marginBottom: 24},
  saveButton: {width: '100%'},
});
