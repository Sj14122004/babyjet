import { useNetworkState } from 'expo-network';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { spacing } from '@/theme';
import { AppText } from './AppText';

/** Shown across the top of every screen while the phone has no internet connection. */
export function OfflineBanner() {
  const p = useTheme();
  const net = useNetworkState();
  const offline = net.isConnected === false || net.isInternetReachable === false;
  if (!offline) return null;
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.bar, { backgroundColor: p.warningSoft }]}>
      <AppText variant="small" color={p.warning} style={{ fontWeight: '700' }}>
        You are offline. Some things may not load or save.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, alignItems: 'center' },
});
