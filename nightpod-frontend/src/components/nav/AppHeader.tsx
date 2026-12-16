import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { NARROW_WIDTH, PAGE_WIDTH, spacing } from '@/theme';
import { AppText } from '../ui/AppText';
import { CircleButton } from '../ui/CircleButton';

/** A page opened directly by its web address has no history, so fall back to a fixed page. */
export const goBack = (fallback: Href = '/start') => (router.canGoBack() ? router.back() : router.replace(fallback));

interface Props {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
  /** Line the laptop heading up with a narrow column of content. */
  narrow?: boolean;
}

export function AppHeader({ title, onBack, right, narrow }: Props) {
  const p = useTheme();
  const { wide } = useLayout();
  const { top } = useSafeAreaInsets();
  const back = onBack ? <CircleButton icon="arrow-back" label="Back" onPress={onBack} /> : null;

  if (wide) {
    return (
      <View style={{ backgroundColor: p.background }}>
        <View style={[styles.bar, styles.wide, narrow && { maxWidth: NARROW_WIDTH }]}>
          {back}
          <AppText variant="display" accessibilityRole="header">
            {title}
          </AppText>
        </View>
      </View>
    );
  }
  return (
    <View style={{ backgroundColor: p.background, paddingTop: top }}>
      <View style={styles.bar}>
        <View style={styles.side}>{back}</View>
        <AppText accessibilityRole="header" numberOfLines={1} style={styles.title}>
          {title}
        </AppText>
        <View style={[styles.side, styles.right]}>{right}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { width: '100%', maxWidth: PAGE_WIDTH, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  wide: { gap: spacing.lg, paddingTop: spacing.lg },
  side: { width: 76, minHeight: 44, justifyContent: 'center' },
  right: { alignItems: 'flex-end' },
  title: { flex: 1, textAlign: 'center', fontSize: 19, lineHeight: 26, fontWeight: '600' },
});
