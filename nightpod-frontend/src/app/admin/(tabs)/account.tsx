import { AccountContent } from '@/components/AccountContent';
import { Screen } from '@/components/ui/Screen';

export default function AdminAccount() {
  return (
    <Screen scroll edges={['left', 'right']}>
      <AccountContent alertsLabel="Get a notification when a new request arrives (while the app is open)." />
    </Screen>
  );
}
