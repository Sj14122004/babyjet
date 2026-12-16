import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useLayout } from '@/hooks/useLayout';
import { useStackOptions } from '@/hooks/useStackOptions';
import { homeFor, isKnownRole } from '@/lib/roles';

export default function AuthLayout() {
  const { state } = useAuth();
  const options = useStackOptions();
  const { wide } = useLayout();
  if (state.status === 'signedIn' && isKnownRole(state.user.role)) return <Redirect href={homeFor(state.user.role)} />;
  return (
    <Stack screenOptions={{ ...options, headerShown: !wide }}>
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ title: 'Sign in' }} />
      <Stack.Screen name="register" options={{ title: 'Create account' }} />
      <Stack.Screen name="forgot-password" options={{ title: 'Forgot password' }} />
    </Stack>
  );
}
