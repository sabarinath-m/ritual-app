import notifee, {TriggerType, RepeatFrequency, AndroidImportance} from '@notifee/react-native';

const CHANNEL_ID = 'habit-reminders';

async function ensureChannel(): Promise<void> {
  await notifee.createChannel({
    id: CHANNEL_ID,
    name: 'Habit reminders',
    importance: AndroidImportance.DEFAULT,
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  const settings = await notifee.requestPermission();
  return settings.authorizationStatus >= 1;
}

/**
 * Schedules a daily local reminder at the given hour/minute — entirely
 * on-device, no backend, no push infrastructure. If a reminder for this
 * habit already exists it's replaced (notification id is derived from
 * the habit id, so re-scheduling is idempotent rather than accumulating
 * duplicate triggers).
 */
export async function scheduleHabitReminder(
  habitId: string,
  habitName: string,
  hour: number,
  minute: number,
): Promise<void> {
  await ensureChannel();

  const now = new Date();
  const trigger = new Date();
  trigger.setHours(hour, minute, 0, 0);
  if (trigger.getTime() <= now.getTime()) {
    trigger.setDate(trigger.getDate() + 1);
  }

  await notifee.createTriggerNotification(
    {
      id: `reminder-${habitId}`,
      title: 'Ritual',
      body: `Time for: ${habitName}`,
      android: {channelId: CHANNEL_ID},
    },
    {
      type: TriggerType.TIMESTAMP,
      timestamp: trigger.getTime(),
      repeatFrequency: RepeatFrequency.DAILY,
    },
  );
}

export async function cancelHabitReminder(habitId: string): Promise<void> {
  await notifee.cancelTriggerNotification(`reminder-${habitId}`);
}
