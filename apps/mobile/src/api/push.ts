/**
 * Push notifications: after sign-in the app asks for permission, gets its Expo push token and
 * registers it at `/api/devices/`; sign-out unregisters it. Tapping a chat notification opens the chat.
 * Needs a physical device and an EAS project id (`extra.eas.projectId` in app.json) — elsewhere
 * (simulators, the web build, tests) this quietly does nothing.
 */
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { http } from './http';

let token: string | null = null;

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: true }),
  });
}

export async function registerPush(): Promise<void> {
  if (Platform.OS === 'web' || !Device.isDevice) return;
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', { name: 'پیام‌ها و یادآوری‌ها', importance: Notifications.AndroidImportance.HIGH });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
    if (status !== 'granted') return;
    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId) return;
    token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    await http.post('/devices/', { token, platform: Platform.OS });
  } catch (e) {
    console.warn('push registration failed', e);
  }
}

export async function unregisterPush(): Promise<void> {
  if (!token) return;
  await http.del('/devices/', { token }).catch(() => {});
  token = null;
}

/** Calls `open` with the notification's data when the user taps one (and for the one that launched the app). */
export function onNotificationTap(open: (data: Record<string, unknown>) => void): () => void {
  if (Platform.OS === 'web') return () => {};
  const last = Notifications.getLastNotificationResponse?.();
  if (last) open(last.notification.request.content.data ?? {});
  const sub = Notifications.addNotificationResponseReceivedListener((r) => open(r.notification.request.content.data ?? {}));
  return () => sub.remove();
}
