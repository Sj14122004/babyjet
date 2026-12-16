import { Redirect, Stack } from 'expo-router';
import { ADMIN_LINKS } from '@/components/nav/links';
import { TopNav } from '@/components/nav/TopNav';
import { useAuth } from '@/context/AuthContext';
import { useStackOptions } from '@/hooks/useStackOptions';
import { homeFor, isKnownRole } from '@/lib/roles';
import { OrderAlerts } from '@/notifications/OrderAlerts';

export default function AdminLayout() {
  const { state } = useAuth();
  const options = useStackOptions();
  if (state.status !== 'signedIn') return <Redirect href="/auth/welcome" />;
  if (state.user.role !== 'admin') {
    return <Redirect href={isKnownRole(state.user.role) ? homeFor(state.user.role) : '/auth/welcome'} />;
  }
  return (
    <>
      <OrderAlerts />
      <TopNav links={ADMIN_LINKS} />
      <Stack screenOptions={options}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="order/[id]" options={{ title: 'Request details' }} />
        <Stack.Screen name="product/edit" options={{ title: 'Product' }} />
      </Stack>
    </>
  );
}
