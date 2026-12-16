import { LinearGradient } from 'expo-linear-gradient';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { NARROW_WIDTH, PAGE_WIDTH, spacing } from '@/theme';
import { OfflineBanner } from './OfflineBanner';

/** How wide content may grow on a laptop: a full page, a reading column, or a form. */
export type PageWidth = 'page' | 'narrow' | 'form';
export const MAX_WIDTH: Record<PageWidth, number> = { page: PAGE_WIDTH, narrow: NARROW_WIDTH, form: 560 };

interface Props {
  children: React.ReactNode;
  /** Wrap content in a keyboard-aware scroll view. */
  scroll?: boolean;
  /** Pull-to-refresh (scroll screens only). */
  refreshing?: boolean;
  onRefresh?: () => void;
  edges?: Edge[];
  padded?: boolean;
  width?: PageWidth;
  contentStyle?: StyleProp<ViewStyle>;
}

export function Screen({ children, scroll, refreshing, onRefresh, edges = ['top', 'left', 'right'], padded = true, width = 'page', contentStyle }: Props) {
  const p = useTheme();
  const { tabSpace, wide } = useLayout();
  const column = [styles.column, { maxWidth: MAX_WIDTH[width] }];
  return (
    <LinearGradient colors={p.gradient} style={styles.flex}>
      <SafeAreaView edges={edges} style={styles.flex}>
        <OfflineBanner />
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {scroll ? (
            <ScrollView
              style={styles.flex}
              contentContainerStyle={[
                padded && column,
                padded && styles.padded,
                styles.grow,
                { paddingBottom: (wide ? 48 : spacing.lg) + tabSpace },
                contentStyle,
              ]}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={p.primary} /> : undefined}
            >
              {children}
            </ScrollView>
          ) : (
            <View style={[styles.flex, padded && column, padded && styles.padded, contentStyle]}>{children}</View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

/** Centres a toolbar above a full-width list, in line with the list's own content. */
export function PageColumn({ style, ...rest }: ViewProps) {
  return <View {...rest} style={[styles.column, { maxWidth: MAX_WIDTH.page }, styles.toolbar, style]} />;
}

/** Side by side on a laptop, stacked on a phone. */
export function Columns({ main, side }: { main: React.ReactNode; side: React.ReactNode }) {
  const { wide } = useLayout();
  return (
    <View style={wide ? styles.columns : styles.stack}>
      <View style={[styles.stack, wide && styles.main]}>{main}</View>
      <View style={[styles.stack, wide && styles.side]}>{side}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  column: { width: '100%', alignSelf: 'center' },
  padded: { padding: spacing.lg, gap: spacing.lg },
  toolbar: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.md, gap: spacing.md },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xl },
  stack: { gap: spacing.lg },
  main: { flex: 1, minWidth: 0 },
  side: { width: 380 },
});
