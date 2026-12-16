import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { radius, spacing } from '@/theme';

interface Props extends ViewProps {
  tone?: 'default' | 'alt' | 'primary';
  style?: StyleProp<ViewStyle>;
}

export function Card({ tone = 'default', style, ...rest }: Props) {
  const p = useTheme();
  const bg = tone === 'alt' ? p.warningSoft : tone === 'primary' ? p.primarySoft : p.surface;
  return <View {...rest} style={[styles.card, { backgroundColor: bg }, style]} />;
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: spacing.lg },
});
