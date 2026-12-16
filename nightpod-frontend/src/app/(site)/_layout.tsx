import { Slot, Stack } from 'expo-router';
import { Platform } from 'react-native';
import { VideoWindowProvider } from '@/components/site/VideoWindow';
import { SiteProvider } from '@/context/SiteContext';

/** The public website. In a browser only the open page is kept, so a video stops when you leave it. */
export default function SiteLayout() {
  return (
    <SiteProvider>
      <VideoWindowProvider>{Platform.OS === 'web' ? <Slot /> : <Stack screenOptions={{ headerShown: false }} />}</VideoWindowProvider>
    </SiteProvider>
  );
}
