import { Ionicons } from '@expo/vector-icons';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import { showAlert } from '@/lib/alert';
import { useAuth } from '@/context/AuthContext';
import { usePreferences, useTheme, type ThemePreference } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { ROLE_LABEL } from '@/lib/roles';
import { requestAlertPermission } from '@/notifications';
import { radius, spacing, TOUCH } from '@/theme';
import { AppText } from './ui/AppText';
import { Toggle } from './ui/Toggle';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { Chip } from './ui/Chip';
import { InfoRow } from './InfoRow';

export interface AccountLink {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}

const THEMES: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function AccountContent({ links = [], alertsLabel }: { links?: AccountLink[]; alertsLabel: string }) {
  const p = useTheme();
  const { wide } = useLayout();
  const { user, logout } = useAuth();
  const { themePreference, setThemePreference, alertsEnabled, setAlertsEnabled } = usePreferences();
  if (!user) return null;

  const toggleAlerts = async (on: boolean) => {
    if (!on) return setAlertsEnabled(false);
    const granted = await requestAlertPermission();
    if (granted) return setAlertsEnabled(true);
    showAlert('Notifications are turned off', 'To get order alerts, allow notifications for NightPod in your phone settings.', Platform.OS === 'web' ? undefined : [
      { text: 'Not now', style: 'cancel' },
      { text: 'Open settings', onPress: () => void Linking.openSettings() },
    ]);
  };

  const confirmLogout = () =>
    showAlert('Sign out?', 'You will need to sign in again to use NightPod.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => void logout() },
    ]);

  return (
    <View style={[styles.wrap, wide && styles.columns]}>
      <Card style={[styles.profile, wide && styles.side]}>
        <View style={[styles.avatar, { backgroundColor: p.ink }]}>
          <AppText variant="title" color={p.onInk}>
            {user.name.trim().charAt(0).toUpperCase()}
          </AppText>
        </View>
        <AppText variant="heading">{user.name}</AppText>
        <AppText muted>{ROLE_LABEL[user.role]}</AppText>
        <View style={styles.full}>
          <InfoRow label="Email" value={user.email} />
          <InfoRow label="Phone" value={user.phone || 'Not added'} />
        </View>
        <AppText variant="caption" muted center>
          Editing your profile isn&apos;t available in the app yet.
        </AppText>
      </Card>

      <View style={[styles.wrap, wide && styles.flex]}>
        {links.map((l) => (
          <Pressable key={l.label} accessibilityRole="button" accessibilityLabel={l.label} onPress={l.onPress}>
            <Card style={styles.link}>
              <Ionicons name={l.icon} size={22} color={p.primary} />
              <AppText variant="label" style={styles.flex}>
                {l.label}
              </AppText>
              <Ionicons name="chevron-forward" size={18} color={p.textMuted} />
            </Card>
          </Pressable>
        ))}

        <Card style={styles.section}>
          <AppText variant="label">Appearance</AppText>
          <View style={styles.chips}>
            {THEMES.map((t) => (
              <Chip key={t.value} label={t.label} selected={themePreference === t.value} onPress={() => setThemePreference(t.value)} />
            ))}
          </View>
        </Card>

        <Card style={styles.switchRow}>
          <View style={styles.flex}>
            <AppText variant="label">Order alerts</AppText>
            <AppText variant="caption" muted>
              {alertsLabel}
            </AppText>
          </View>
          <Toggle
            value={alertsEnabled}
            onValueChange={(v) => void toggleAlerts(v)}
            accessibilityLabel="Order alerts"
          />
        </Card>

        <Button title="Sign out" variant="secondary" onPress={confirmLogout} icon={<Ionicons name="log-out-outline" size={20} color={p.text} />} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.lg },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xl },
  side: { width: 380 },
  profile: { alignItems: 'center', gap: spacing.xs },
  avatar: { width: 72, height: 72, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  full: { alignSelf: 'stretch', marginTop: spacing.md },
  link: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: TOUCH },
  section: { gap: spacing.md },
  chips: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
});
