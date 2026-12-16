import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { AuthScreen } from '@/components/AuthScreen';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SUPPORT_PHONE } from '@/config';
import { useTheme } from '@/context/PreferencesContext';
import { callNumber } from '@/lib/call';
import { isDialable } from '@/lib/phone';
import { spacing } from '@/theme';

/** The backend has no password-reset endpoint yet, so the app cannot reset a password by itself. */
export default function ForgotPassword() {
  const p = useTheme();
  return (
    <AuthScreen>
      <Card style={styles.card}>
        <Ionicons name="key-outline" size={40} color={p.primary} />
        <AppText variant="heading" center>
          Password reset isn&apos;t available yet
        </AppText>
        <AppText muted center>
          Resetting a password from the app isn&apos;t supported right now. Send us a message with the email address of your account, and we will help you get back in.
        </AppText>
      </Card>
      <Button title="Send a message" onPress={() => router.push('/contact')} />
      {isDialable(SUPPORT_PHONE) ? <Button title="Call support" variant="secondary" onPress={() => void callNumber(SUPPORT_PHONE)} /> : null}
    </AuthScreen>
  );
}

const styles = StyleSheet.create({ card: { alignItems: 'center', gap: spacing.md } });
