import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { radius } from '@/theme';
import { AppText } from './AppText';

interface Props {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  tone?: 'surface' | 'ink';
  size?: number;
  badge?: number;
  disabled?: boolean;
}

export function CircleButton({ icon, label, onPress, tone = 'surface', size = 44, badge, disabled }: Props) {
  const p = useTheme();
  const ink = tone === 'ink';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      hitSlop={Math.max(0, (48 - size) / 2)}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { width: size, height: size, backgroundColor: ink ? p.ink : p.surface, opacity: disabled ? 0.35 : pressed ? 0.75 : 1 },
      ]}
    >
      <Ionicons name={icon} size={Math.round(size * 0.46)} color={ink ? p.onInk : p.text} />
      {badge ? (
        <View style={[styles.badge, { backgroundColor: p.primary, borderColor: p.surface }]}>
          <AppText color={p.onPrimary} style={styles.badgeText}>
            {badge}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -5, right: -5, minWidth: 20, height: 20, borderRadius: 10, borderWidth: 2, paddingHorizontal: 3, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 11, lineHeight: 14, fontWeight: '600' },
});
