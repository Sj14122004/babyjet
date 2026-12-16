import { Redirect } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { homeFor, isKnownRole } from '@/lib/roles';

export default function Index() {
  const { state } = useAuth();
  if (state.status === 'signedIn' && isKnownRole(state.user.role)) return <Redirect href={homeFor(state.user.role)} />;
  return <Redirect href="/auth/welcome" />;
}
