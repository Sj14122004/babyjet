import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { spacing } from '@/theme';
import { AppText } from './AppText';
import { Button } from './Button';

export function LoadingView({ label = 'Loading…' }: { label?: string }) {
  const p = useTheme();
  return (
    <View style={styles.center} accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator size="large" color={p.primary} />
      <AppText muted>{label}</AppText>
    </View>
  );
}

interface EmptyProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon = 'cube-outline', title, message, actionLabel, onAction }: EmptyProps) {
  const p = useTheme();
  return (
    <View style={styles.center}>
      <Ionicons name={icon} size={48} color={p.primary} />
      <AppText variant="heading" center>
        {title}
      </AppText>
      {message ? (
        <AppText muted center>
          {message}
        </AppText>
      ) : null}
      {actionLabel && onAction ? <Button title={actionLabel} onPress={onAction} style={styles.action} /> : null}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const p = useTheme();
  return (
    <View style={styles.center} accessibilityRole="alert">
      <Ionicons name="cloud-offline-outline" size={48} color={p.danger} />
      <AppText variant="heading" center>
        Something went wrong
      </AppText>
      <AppText muted center>
        {message}
      </AppText>
      {onRetry ? <Button title="Try again" onPress={onRetry} style={styles.action} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  action: { alignSelf: 'center', width: '100%', maxWidth: 320, marginTop: spacing.sm },
});
