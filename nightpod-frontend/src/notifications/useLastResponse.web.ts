import type { NotificationResponse } from 'expo-notifications';

/** expo-notifications has no tap responses on web, and its hook throws there. */
export const useLastResponse = (): NotificationResponse | null | undefined => null;
