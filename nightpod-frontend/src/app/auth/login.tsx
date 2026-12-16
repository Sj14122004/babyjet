import { Link, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { AuthScreen } from '@/components/AuthScreen';
import { AppText } from '@/components/ui/AppText';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/PreferencesContext';
import { useZodForm } from '@/hooks/useZodForm';
import { loginSchema } from '@/schemas/auth';
import { font, spacing } from '@/theme';

export default function Login() {
  const p = useTheme();
  const { login } = useAuth();
  const form = useZodForm(loginSchema, { email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (busy) return;
    const data = form.validate();
    if (!data) return;
    setBusy(true);
    setError(null);
    try {
      await login(data.email, data.password);
      // The auth layout redirects to the right area once signed in.
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <AuthScreen>
      <AppText variant="display">Welcome back</AppText>
      {error ? <Banner tone="error" message={error} /> : null}
      <View style={styles.form}>
        <TextField
          label="Email"
          value={form.values.email}
          onChangeText={(v) => form.setValue('email', v)}
          error={form.errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
        />
        <TextField
          label="Password"
          value={form.values.password}
          onChangeText={(v) => form.setValue('password', v)}
          error={form.errors.password}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={() => void submit()}
        />
        <Link href="/auth/forgot-password" style={{ color: p.primary, fontFamily: font.medium, paddingVertical: spacing.sm }}>
          Forgot password?
        </Link>
      </View>
      <Button title="Sign in" onPress={() => void submit()} loading={busy} />
      <Button title="Create an account" variant="ghost" onPress={() => router.replace('/auth/register')} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({ form: { gap: spacing.md } });
