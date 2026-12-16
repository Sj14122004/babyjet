import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL = 'orders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

async function ensureChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Order updates',
    // eslint-disable-next-line import/namespace -- exported by expo-notifications; the lint plugin cannot resolve it
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

/** Asks the OS for permission. Only called when the user switches order alerts on. */
export async function requestAlertPermission(): Promise<boolean> {
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const next = await Notifications.requestPermissionsAsync();
  return next.granted;
}

export async function hasAlertPermission(): Promise<boolean> {
  return (await Notifications.getPermissionsAsync()).granted;
}

export interface AlertData extends Record<string, unknown> {
  orderId: string;
  role: 'parent' | 'admin';
}

/** A local notification, shown on this phone. Remote push needs a backend feature that does not exist yet. */
export async function notifyLocal(title: string, body: string, data: AlertData): Promise<void> {
  if (!(await hasAlertPermission())) return;
  await ensureChannel();
  await Notifications.scheduleNotificationAsync({
    content: { title, body, data },
    trigger: Platform.OS === 'android' ? { channelId: CHANNEL } : null,
  });
}

export { Notifications };
