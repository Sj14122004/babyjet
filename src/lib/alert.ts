import { Alert, Platform, type AlertButton } from 'react-native';

/** Alert.alert does nothing in a browser, so the website uses the browser's own dialogs. */
export function showAlert(title: string, message?: string, buttons?: AlertButton[]): void {
  if (Platform.OS !== 'web') return Alert.alert(title, message, buttons);
  const text = message ? `${title}\n\n${message}` : title;
  const action = buttons?.find((b) => b.style !== 'cancel' && b.onPress);
  if (!action) return window.alert(text);
  if (window.confirm(text)) action.onPress?.();
  else buttons?.find((b) => b.style === 'cancel')?.onPress?.();
}
