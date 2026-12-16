import { Redirect, Stack } from 'expo-router';
import { PARENT_LINKS } from '@/components/nav/links';
import { TopNav } from '@/components/nav/TopNav';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useStackOptions } from '@/hooks/useStackOptions';
import { homeFor, isKnownRole, signedOutHref } from '@/lib/roles';
import { OrderAlerts } from '@/notifications/OrderAlerts';

export default function ParentLayout() {
  const { state } = useAuth();
  const options = useStackOptions();
  const { count } = useCart();
  if (state.status !== 'signedIn') return <Redirect href={signedOutHref(state)} />;
  if (state.user.role !== 'parent') {
    return <Redirect href={isKnownRole(state.user.role) ? homeFor(state.user.role) : '/auth/welcome'} />;
  }
  return (
    <>
      <OrderAlerts />
      <TopNav links={PARENT_LINKS} badges={{ cart: count }} />
      <Stack screenOptions={options}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="product/[id]" options={{ title: 'Product' }} />
        <Stack.Screen name="checkout" options={{ title: 'Review request' }} />
        <Stack.Screen name="order/[id]" options={{ title: 'Request details' }} />
        <Stack.Screen name="addresses/index" options={{ title: 'Delivery addresses' }} />
        <Stack.Screen name="addresses/edit" options={{ title: 'Address' }} />
        <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
        <Stack.Screen name="support" options={{ title: 'Help and support' }} />
      </Stack>
    </>
  );
}
