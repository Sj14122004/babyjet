import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AuthScreen } from '@/components/AuthScreen';
import { EmergencyNotice } from '@/components/EmergencyNotice';
import { Brand } from '@/components/nav/Brand';
import { AppText } from '@/components/ui/AppText';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Photo } from '@/components/ui/Photo';
import { PHOTOS } from '@/constants/photos';
import { useAuth } from '@/context/AuthContext';
import { useLayout } from '@/hooks/useLayout';
import { radius, spacing } from '@/theme';

export default function Welcome() {
  const { state } = useAuth();
  const { wide } = useLayout();
  const notice = state.status === 'signedOut' ? state.notice : undefined;
  return (
    <AuthScreen start>
      {wide ? null : (
        <View style={styles.hero}>
          <Brand link />
          <Photo source={PHOTOS.hero} style={styles.photo} />
        </View>
      )}
      <View style={styles.copy}>
        <AppText variant="display" center={!wide} style={wide && styles.big}>
          Baby essentials, delivered day or night
        </AppText>
        <AppText muted center={!wide}>
          Send a request and your local shop checks stock, confirms the price and gets it to you.
        </AppText>
      </View>
      {notice ? <Banner tone="warning" message={notice} /> : null}
      <View style={[styles.actions, wide && styles.row]}>
        <Button title="Create account" onPress={() => router.push('/auth/register')} style={wide && styles.flex} />
        <Button title="Sign in" variant="secondary" onPress={() => router.push('/auth/login')} style={wide && styles.flex} />
      </View>
      <EmergencyNotice compact={wide} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.lg, paddingTop: spacing.sm },
  photo: { width: '100%', aspectRatio: 1.35, borderRadius: radius.lg },
  copy: { gap: spacing.md },
  big: { fontSize: 46, lineHeight: 52, letterSpacing: -1.2 },
  actions: { gap: spacing.md },
  row: { flexDirection: 'row' },
  flex: { flex: 1 },
});
