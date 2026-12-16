import { router } from 'expo-router';
import { AccountContent } from '@/components/AccountContent';
import { Screen } from '@/components/ui/Screen';

export default function ParentAccount() {
  return (
    <Screen scroll edges={['left', 'right']}>
      <AccountContent
        alertsLabel="Get a notification when the shop updates your request (while the app is open)."
        links={[
          { label: 'Delivery addresses', icon: 'location-outline', onPress: () => router.push('/parent/addresses') },
          { label: 'Notifications', icon: 'notifications-outline', onPress: () => router.push('/parent/notifications') },
          { label: 'Help and support', icon: 'help-buoy-outline', onPress: () => router.push('/parent/support') },
          { label: 'Questions and answers', icon: 'help-circle-outline', onPress: () => router.push('/faqs') },
          { label: 'About BabyJet', icon: 'information-circle-outline', onPress: () => router.push('/about') },
          { label: 'Privacy policy', icon: 'lock-closed-outline', onPress: () => router.push('/privacy') },
          { label: 'Terms of service', icon: 'document-text-outline', onPress: () => router.push('/terms') },
        ]}
      />
    </Screen>
  );
}
