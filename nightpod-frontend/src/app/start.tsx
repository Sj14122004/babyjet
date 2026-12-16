import { Redirect, useLocalSearchParams, type Href } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { homeFor, isKnownRole } from '@/lib/roles';

/** The way into the app: each role's own area, or the welcome screen. `?product=` opens one product for a parent. */
export default function Start() {
  const { state } = useAuth();
  const { product } = useLocalSearchParams<{ product?: string }>();
  if (state.status !== 'signedIn' || !isKnownRole(state.user.role)) return <Redirect href="/auth/welcome" />;
  if (state.user.role === 'parent' && product && /^[a-f0-9]{24}$/i.test(product)) return <Redirect href={`/parent/product/${product}` as Href} />;
  return <Redirect href={homeFor(state.user.role)} />;
}
