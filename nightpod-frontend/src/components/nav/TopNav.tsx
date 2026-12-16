import { router, usePathname, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { PAGE_WIDTH, radius, spacing } from '@/theme';
import { AppText } from '../ui/AppText';
import { Brand } from './Brand';
import { isActiveLink, type NavLink } from './links';

/** Website navigation. Phones use the floating tab bar instead. */
export function TopNav({ links, badges = {} }: { links: NavLink[]; badges?: Record<string, number> }) {
  const p = useTheme();
  const path = usePathname();
  const { wide } = useLayout();
  if (!wide) return null;

  const go = (href: string) => {
    // From a detail page, go back to the tabs rather than stacking a second copy of them.
    if (links.some((l) => l.href === path)) router.navigate(href as Href);
    else router.dismissTo(href as Href);
  };

  return (
    <View style={{ backgroundColor: p.background }}>
      <View style={styles.bar}>
        <Pressable accessibilityRole="link" accessibilityLabel="NightPod home" onPress={() => go(links[0]!.href)}>
          <Brand />
        </Pressable>
        <View role="navigation" style={[styles.links, { backgroundColor: p.surface }]}>
          {links.map((l) => {
            const active = isActiveLink(l, path);
            const badge = badges[l.name];
            return (
              <Pressable
                key={l.name}
                accessibilityRole="link"
                accessibilityLabel={badge ? `${l.title}, ${badge}` : l.title}
                onPress={() => go(l.href)}
                style={({ pressed }) => [styles.link, active && { backgroundColor: p.primarySoft }, pressed && { opacity: 0.7 }]}
              >
                <AppText variant="label" color={active ? p.primary : p.text}>
                  {l.title}
                </AppText>
                {badge ? (
                  <View style={[styles.badge, { backgroundColor: p.primary }]}>
                    <AppText variant="caption" color={p.onPrimary} style={{ fontWeight: '600' }}>
                      {badge}
                    </AppText>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { width: '100%', maxWidth: PAGE_WIDTH, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingVertical: 14 },
  links: { flexDirection: 'row', gap: 2, padding: 5, borderRadius: radius.pill },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 42, paddingHorizontal: 18, borderRadius: radius.pill },
  badge: { minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center' },
});
