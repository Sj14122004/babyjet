import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { radius, spacing } from '@/theme';
import { AppText } from './AppText';

interface Props {
  value: number;
  min?: number;
  max: number;
  onChange: (next: number) => void;
  label: string;
}

function StepButton({ icon, disabled, onPress, name }: { icon: 'add' | 'remove'; disabled: boolean; onPress: () => void; name: string }) {
  const p = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      disabled={disabled}
      onPress={onPress}
      hitSlop={{ top: 7, bottom: 7, left: 8, right: 6 }}
      style={({ pressed }) => [styles.btn, { borderColor: p.border, backgroundColor: pressed ? p.surfaceAlt : 'transparent', opacity: disabled ? 0.4 : 1 }]}
    >
      <Ionicons name={icon} size={18} color={p.text} />
    </Pressable>
  );
}

export function QuantityStepper({ value, min = 1, max, onChange, label }: Props) {
  return (
    <View style={styles.row} accessibilityLabel={`${label} quantity: ${value}`}>
      <StepButton icon="remove" name={`Decrease ${label}`} disabled={value <= min} onPress={() => onChange(value - 1)} />
      <AppText variant="label" style={styles.value}>
        {value}
      </AppText>
      <StepButton icon="add" name={`Increase ${label}`} disabled={value >= max} onPress={() => onChange(value + 1)} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  btn: { width: 34, height: 34, borderRadius: radius.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  value: { minWidth: 30, textAlign: 'center', fontWeight: '600' },
});
