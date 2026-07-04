import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import HabitListScreen from '../habits/HabitListScreen';
import AddHabitScreen from '../habits/AddHabitScreen';
import StatsScreen from '../stats/StatsScreen';

export type RootStackParamList = {
  HabitList: undefined;
  AddHabit: undefined;
  Stats: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="HabitList" component={HabitListScreen} options={{title: 'Ritual'}} />
        <Stack.Screen name="AddHabit" component={AddHabitScreen} options={{title: 'New habit'}} />
        <Stack.Screen name="Stats" component={StatsScreen} options={{title: 'Stats'}} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
