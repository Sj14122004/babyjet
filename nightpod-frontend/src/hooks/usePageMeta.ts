import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Platform } from 'react-native';

const NAME = 'BabyJet';

/** Sets the browser tab's title and the description search engines show. Does nothing on phones. */
export function usePageMeta(title: string | undefined, description: string | undefined) {
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'web') return;
      document.title = title && title !== NAME ? `${title} | ${NAME}` : NAME;
      const tag = document.querySelector('meta[name="description"]');
      const before = tag?.getAttribute('content') ?? '';
      if (description) tag?.setAttribute('content', description);
      return () => {
        document.title = NAME;
        tag?.setAttribute('content', before);
      };
    }, [title, description]),
  );
}
