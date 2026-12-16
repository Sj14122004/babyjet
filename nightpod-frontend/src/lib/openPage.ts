import { router, type Href } from 'expo-router';
import { Platform } from 'react-native';

/** Shows a page of the public website: in a new tab on a computer, or inside the phone app. */
export function openPage(path: string): void {
  if (Platform.OS === 'web') window.open(path, '_blank', 'noopener');
  else router.push((path === '/' ? '/about' : path) as Href);
}
