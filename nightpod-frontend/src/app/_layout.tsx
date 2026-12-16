import { Outfit_400Regular } from '@expo-google-fonts/outfit/400Regular';
import { Outfit_500Medium } from '@expo-google-fonts/outfit/500Medium';
import { Outfit_600SemiBold } from '@expo-google-fonts/outfit/600SemiBold';
import { Outfit_700Bold } from '@expo-google-fonts/outfit/700Bold';
import { useFonts } from 'expo-font';
import { Stack, router, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorState, LoadingView } from '@/components/ui/States';
import { AddressProvider } from '@/context/AddressContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { PreferencesProvider, usePreferences } from '@/context/PreferencesContext';
import { configError } from '@/config';
import { useLastResponse } from '@/notifications/useLastResponse';
import { isKnownRole } from '@/lib/roles';
import { Button } from '@/components/ui/Button';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold });
  const loaded = fontsLoaded || !!fontError;
  useEffect(() => {
    // The website's loading sign, see public/index.html.
    if (loaded && Platform.OS === 'web') document.getElementById('splash')?.remove();
  }, [loaded]);
  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <PreferencesProvider>
        <AuthProvider>
          <CartProvider>
            <AddressProvider>
              <Gate />
            </AddressProvider>
          </CartProvider>
        </AuthProvider>
      </PreferencesProvider>
    </SafeAreaProvider>
  );
}

/** Opens the right order when someone taps an order alert. */
function useNotificationTaps() {
  const { user } = useAuth();
  const last = useLastResponse();
  const handled = useRef<string | null>(null);

  useEffect(() => {
    if (!last || !user) return;
    const id = last.notification.request.identifier;
    if (handled.current === id) return;
    handled.current = id;
    const data = last.notification.request.content.data as { orderId?: string; role?: string } | undefined;
    if (data?.orderId && data.role === user.role && (user.role === 'parent' || user.role === 'admin')) {
      router.push(`/${user.role}/order/${data.orderId}` as never);
    }
  }, [last, user]);
}

/** Public pages open at once. They do not wait for the sign-in check or need it to succeed. */
const isPublicPath = (path: string) => Platform.OS === 'web' && !/^\/(start|auth|parent|admin|delivery)(\/|$)/.test(path);

function Gate() {
  const isPublic = isPublicPath(usePathname());
  const { state, retry, logout } = useAuth();
  const { ready, palette, isDark } = usePreferences();
  useNotificationTaps();

  if (!ready || (state.status === 'loading' && !isPublic)) {
    return (
      <View style={[styles.fill, { backgroundColor: palette.background }]}>
        <LoadingView label="Starting BabyJet…" />
      </View>
    );
  }
  if (configError) {
    return (
      <View style={[styles.fill, { backgroundColor: palette.background }]}>
        <ErrorState message={configError} />
      </View>
    );
  }
  if (state.status === 'unreachable' && !isPublic) {
    return (
      <View style={[styles.fill, { backgroundColor: palette.background }]}>
        <ErrorState message={state.message} onRetry={retry} />
      </View>
    );
  }
  if (state.status === 'signedIn' && !isKnownRole(state.user.role) && !isPublic) {
    return (
      <View style={[styles.fill, { backgroundColor: palette.background }]}>
        <ErrorState message="This account type isn't supported in the BabyJet app." />
        <View style={styles.signOut}>
          <Button title="Sign out" variant="secondary" onPress={() => void logout()} />
        </View>
      </View>
    );
  }
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.background } }} />
    </>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 }, signOut: { padding: 24 } });
