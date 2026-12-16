import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { useSite } from '@/context/SiteContext';
import { useLayout } from '@/hooks/useLayout';
import { usePageMeta } from '@/hooks/usePageMeta';
import { NARROW_WIDTH, PAGE_WIDTH, spacing } from '@/theme';
import type { SiteData } from '@/types/cms';
import { AppHeader, goBack } from '../nav/AppHeader';
import { AppText } from '../ui/AppText';
import { OfflineBanner } from '../ui/OfflineBanner';
import { ErrorState, LoadingView } from '../ui/States';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

const web = Platform.OS === 'web';

interface Props {
  /** The browser tab's title. Defaults to the page heading. */
  title: string | ((site: SiteData) => string);
  description?: (site: SiteData) => string;
  children: (site: SiteData) => ReactNode;
}

/** Frame of every public page. The website gets its header and footer; in the phone app the page opens like any other screen. */
export function SitePage({ title, description, children }: Props) {
  const p = useTheme();
  const site = useSite();
  const name = typeof title === 'string' ? title : site.data ? title(site.data) : undefined;
  usePageMeta(name, site.data && description?.(site.data));
  const company = site.data?.pages.site;

  return (
    <LinearGradient colors={p.gradient} style={styles.flex}>
      {web ? <SiteHeader site={company} /> : <AppHeader title={name ?? ''} onBack={() => goBack()} />}
      <OfflineBanner />
      <ScrollView style={styles.flex} contentContainerStyle={styles.grow} keyboardShouldPersistTaps="handled">
        <View role="main" style={styles.grow}>
          {site.data ? (
            children(site.data)
          ) : (
            <View style={styles.wait}>{site.error ? <ErrorState message={site.error} onRetry={site.reload} /> : <LoadingView />}</View>
          )}
        </View>
        {web ? <SiteFooter site={company} /> : null}
      </ScrollView>
    </LinearGradient>
  );
}

/** A band of the page, with its content lined up with the header. */
export function Section({ children, narrow, style }: { children: ReactNode; narrow?: boolean; style?: StyleProp<ViewStyle> }) {
  const { wide } = useLayout();
  return <View style={[styles.section, wide && styles.sectionWide, narrow && { maxWidth: NARROW_WIDTH + spacing.lg * 2 }, style]}>{children}</View>;
}

export function Heading({ children, level = 2, color, center }: { children: string; level?: 1 | 2 | 3; color?: string; center?: boolean }) {
  const { wide } = useLayout();
  const size = level === 1 ? (wide ? styles.h1Wide : styles.h1) : level === 2 ? (wide ? styles.h2Wide : styles.h2) : styles.h3;
  return (
    <AppText role="heading" aria-level={level} color={color} center={center} style={size}>
      {children}
    </AppText>
  );
}

/** The heading at the top of an inner page. */
export function PageIntro({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  const { wide } = useLayout();
  return (
    <View style={[styles.intro, wide && styles.introWide]}>
      <Heading level={1}>{title}</Heading>
      {intro ? (
        <AppText muted style={styles.lead}>
          {intro}
        </AppText>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  wait: { minHeight: 420, flexGrow: 1 },
  section: { width: '100%', maxWidth: PAGE_WIDTH, alignSelf: 'center', paddingHorizontal: spacing.lg, paddingVertical: 28, gap: spacing.xl },
  sectionWide: { paddingVertical: 48, gap: spacing.xxl },
  intro: { gap: spacing.md, paddingTop: spacing.sm },
  introWide: { paddingTop: spacing.lg, maxWidth: 760 },
  lead: { fontSize: 18, lineHeight: 28 },
  h1: { fontSize: 36, lineHeight: 41, fontWeight: '600', letterSpacing: -0.9 },
  h1Wide: { fontSize: 56, lineHeight: 60, fontWeight: '600', letterSpacing: -1.8 },
  h2: { fontSize: 27, lineHeight: 33, fontWeight: '600', letterSpacing: -0.5 },
  h2Wide: { fontSize: 38, lineHeight: 44, fontWeight: '600', letterSpacing: -1 },
  h3: { fontSize: 20, lineHeight: 26, fontWeight: '600', letterSpacing: -0.2 },
});
