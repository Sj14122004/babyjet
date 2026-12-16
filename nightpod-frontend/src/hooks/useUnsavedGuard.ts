import { useNavigation, usePreventRemove } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { showAlert } from '@/lib/alert';

/** Asks before leaving a form with changes that have not been saved. */
export function useUnsavedGuard(dirty: boolean) {
  const navigation = useNavigation();
  type Action = Parameters<typeof navigation.dispatch>[0];
  const [leaving, setLeaving] = useState<Action | null>(null);
  usePreventRemove(dirty && !leaving, ({ data }) =>
    showAlert('Leave without saving?', 'Your changes will be lost.', [
      { text: 'Stay', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: () => setLeaving(data.action as Action) },
    ]),
  );
  // Leave only after the guard above has been switched off, or it stops the same step again.
  useEffect(() => {
    if (leaving) navigation.dispatch(leaving);
  }, [leaving, navigation]);
  // Closing the tab or reloading is outside the app's own navigation.
  useEffect(() => {
    if (Platform.OS !== 'web' || !dirty || leaving) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, leaving]);
}
