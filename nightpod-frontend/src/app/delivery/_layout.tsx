import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useStackOptions } from '@/hooks/useStackOptions';
import { homeFor, isKnownRole, signedOutHref } from '@/lib/roles';

export default function DeliveryLayout() {
  const { state } = useAuth();
  const options = useStackOptions();
  if (state.status !== 'signedIn') return <Redirect href={signedOutHref(state)} />;
  if (state.user.role !== 'delivery') {
    return <Redirect href={isKnownRole(state.user.role) ? homeFor(state.user.role) : '/auth/welcome'} />;
  }
  return (
    <Stack screenOptions={options}>
      <Stack.Screen name="index" options={{ title: 'Deliveries' }} />
    </Stack>
  );
}
