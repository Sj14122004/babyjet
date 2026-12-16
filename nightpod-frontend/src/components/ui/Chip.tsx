import { Pressable, StyleSheet, type ImageSourcePropType } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { radius, spacing } from '@/theme';
import { AppText } from './AppText';
import { Photo } from './Photo';

interface Props {
  label: string;
  selected?: boolean;
  onPress: () => void;
  count?: number;
  /** Shows a small picture before the label (product categories). */
  photo?: ImageSourcePropType;
}

export function Chip({ label, selected, onPress, count, photo }: Props) {
  const p = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      accessibilityLabel={count === undefined ? label : `${label}, ${count}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        photo ? styles.withTile : null,
        { backgroundColor: selected ? p.primary : p.surface, borderColor: selected ? p.primary : photo ? p.surface : p.border, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      {photo ? <Photo source={photo} style={styles.tile} /> : null}
      <AppText variant="small" color={selected ? p.onPrimary : p.text} style={{ fontWeight: '500' }}>
        {count === undefined ? label : `${label} (${count})`}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { minHeight: 44, paddingHorizontal: 18, borderRadius: radius.pill, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  withTile: { minHeight: 52, paddingLeft: 6, paddingRight: 18, borderRadius: radius.md },
  tile: { width: 40, height: 40, borderRadius: 12 },
});
