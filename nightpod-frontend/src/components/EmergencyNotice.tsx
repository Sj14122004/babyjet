import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { EMERGENCY_NUMBER } from '@/constants';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { callNumber } from '@/lib/call';
import { radius, spacing } from '@/theme';
import { AppText } from './ui/AppText';
import { Button } from './ui/Button';

/** NightPod delivers supplies only. This notice is shown wherever a parent might mistake it for medical help. */
export function EmergencyNotice({ compact }: { compact?: boolean }) {
  const p = useTheme();
  const { wide } = useLayout();
  return (
    <View accessibilityRole="summary" style={[styles.box, wide && styles.row, { backgroundColor: p.dangerSoft }]}>
      <View style={[styles.head, wide && styles.grow]}>
        <View style={[styles.icon, { backgroundColor: p.surface }]}>
          <Ionicons name="medkit-outline" size={20} color={p.danger} />
        </View>
        <View style={styles.text}>
          <AppText variant="label" color={p.danger}>
            Medical emergency?
          </AppText>
          <AppText variant="small">
            NightPod delivers baby supplies only. It is not a medical service and cannot give medical advice. If your baby needs urgent care, call {EMERGENCY_NUMBER} now.
          </AppText>
        </View>
      </View>
      {compact ? null : (
        <Button title={`Call ${EMERGENCY_NUMBER}`} variant="urgent" onPress={() => void callNumber(EMERGENCY_NUMBER)} icon={<Ionicons name="call" size={18} color={p.surface} />} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl },
  head: { flexDirection: 'row', gap: spacing.md },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  grow: { flex: 1 },
  text: { flex: 1, gap: 2 },
});
