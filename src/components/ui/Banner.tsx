import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { radius, spacing } from '@/theme';
import { AppText } from './AppText';

type Tone = 'info' | 'success' | 'warning' | 'error';

export function Banner({ tone = 'info', message }: { tone?: Tone; message: string }) {
  const p = useTheme();
  const scheme = {
    info: { bg: p.primarySoft, fg: p.primary, icon: 'information-circle' as const },
    success: { bg: p.successSoft, fg: p.success, icon: 'checkmark-circle' as const },
    warning: { bg: p.warningSoft, fg: p.warning, icon: 'warning' as const },
    error: { bg: p.dangerSoft, fg: p.danger, icon: 'alert-circle' as const },
  }[tone];
  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
      style={[styles.banner, { backgroundColor: scheme.bg }]}
    >
      <Ionicons name={scheme.icon} size={20} color={scheme.fg} />
      <AppText variant="small" color={scheme.fg} style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, alignItems: 'flex-start' },
  text: { flex: 1, fontWeight: '500' },
});
