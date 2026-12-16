import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ApiError, errorMessage } from '@/api/client';
import { AuthScreen } from '@/components/AuthScreen';
import { TextLink } from '@/components/site/SiteLink';
import { AppText } from '@/components/ui/AppText';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/context/AuthContext';
import { useZodForm } from '@/hooks/useZodForm';
import { registerSchema } from '@/schemas/auth';
import { spacing } from '@/theme';

export default function Register() {
  const { register } = useAuth();
  const form = useZodForm(registerSchema, { name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (busy) return;
    const data = form.validate();
    if (!data) return;
    setBusy(true);
    setError(null);
    try {
      await register({ name: data.name, email: data.email, password: data.password, ...(data.phone ? { phone: data.phone } : {}) });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) form.setServerError('email', err.message);
      else setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <AuthScreen>
      <AppText variant="display">Create your account</AppText>
      <AppText muted>Parents can request baby supplies once signed in.</AppText>
      {error ? <Banner tone="error" message={error} /> : null}
      <View style={styles.form}>
        <TextField label="Full name" value={form.values.name} onChangeText={(v) => form.setValue('name', v)} error={form.errors.name} autoComplete="name" textContentType="name" autoCapitalize="words" />
        <TextField label="Email" value={form.values.email} onChangeText={(v) => form.setValue('email', v)} error={form.errors.email} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" />
        <TextField label="Phone (optional)" value={form.values.phone} onChangeText={(v) => form.setValue('phone', v)} error={form.errors.phone} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" />
        <TextField label="Password" hint="At least 6 characters" value={form.values.password} onChangeText={(v) => form.setValue('password', v)} error={form.errors.password} secureTextEntry autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" />
        <TextField label="Confirm password" value={form.values.confirmPassword} onChangeText={(v) => form.setValue('confirmPassword', v)} error={form.errors.confirmPassword} secureTextEntry autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" onSubmitEditing={() => void submit()} />
      </View>
      <Button title="Create account" onPress={() => void submit()} loading={busy} />
      <View style={styles.legal}>
        <AppText variant="small" muted>
          By creating an account you agree to our
        </AppText>
        <TextLink href="/terms">Terms of service</TextLink>
        <TextLink href="/privacy">Privacy policy</TextLink>
      </View>
      <Button title="I already have an account" variant="ghost" onPress={() => router.replace('/auth/login')} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.md }, legal: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: spacing.sm } });
