import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { spacing } from '@/theme';
import { AppText } from '../ui/AppText';

export function Brand() {
  const p = useTheme();
  return (
    <View style={styles.row}>
      <View style={[styles.mark, { backgroundColor: p.ink }]}>
        <Ionicons name="moon" size={18} color={p.onInk} />
      </View>
      <AppText style={styles.name}>NightPod</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mark: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 20, lineHeight: 26, fontWeight: '600', letterSpacing: -0.3 },
});
