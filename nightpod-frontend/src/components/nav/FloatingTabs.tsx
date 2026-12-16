import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, Tabs, type Href } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/context/PreferencesContext';
import { TabSpaceContext, useLayout } from '@/hooks/useLayout';
import { radius, spacing } from '@/theme';
import { AppText } from '../ui/AppText';
import { AppHeader } from './AppHeader';
import type { NavLink } from './links';

type BarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const BAR_HEIGHT = 68;

interface Props {
  links: NavLink[];
  badges?: Record<string, number>;
  /** The first tab draws its own header. */
  customHome?: boolean;
  /** Show a back arrow to the first tab, as on the category and cart pages. */
  backToHome?: boolean;
  headerRight?: (name: string) => ReactNode;
}

export function FloatingTabs({ links, badges = {}, customHome, backToHome, headerRight }: Props) {
  const p = useTheme();
  const { wide } = useLayout();
  const { bottom } = useSafeAreaInsets();
  const offset = Math.max(bottom, spacing.md);

  return (
    <TabSpaceContext.Provider value={wide ? 0 : BAR_HEIGHT + offset}>
      <Tabs
        screenOptions={{ sceneStyle: { backgroundColor: p.background } }}
        tabBar={(props) => (wide ? null : <Bar {...props} links={links} badges={badges} offset={offset} />)}
      >
        {links.map((l, i) => (
          <Tabs.Screen
            key={l.name}
            name={l.name}
            options={{
              title: l.title,
              headerShown: !(i === 0 && customHome),
              header: () => (
                <AppHeader
                  title={l.title}
                  onBack={backToHome && !wide ? () => router.navigate(links[0]!.href as Href) : undefined}
                  right={headerRight?.(l.name)}
                />
              ),
            }}
          />
        ))}
      </Tabs>
    </TabSpaceContext.Provider>
  );
}

function Bar({ state, emitter, navigateToTab, links, badges, offset }: BarProps & { links: NavLink[]; badges: Record<string, number>; offset: number }) {
  const p = useTheme();
  // Six tabs need slightly smaller buttons to fit a narrow phone.
  const size = links.length > 5 ? 44 : 50;
  const round = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View style={[styles.dock, { bottom: offset, pointerEvents: 'box-none' }]}>
      <View accessibilityRole="tablist" style={[styles.bar, links.length > 5 && styles.barTight, { backgroundColor: p.surface, borderColor: p.accentGradient[1] }]}>
        {state.routes.map((route, i) => {
          const link = links.find((l) => l.name === route.name);
          if (!link) return null;
          const focused = state.index === i;
          const badge = badges[link.name];
          const icon = <Ionicons name={focused ? link.on : link.off} size={22} color={focused ? '#06282C' : p.text} />;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={badge ? `${link.title}, ${badge}` : link.title}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) navigateToTab(route.key);
              }}
              style={[styles.hit, { width: size + 4 }]}
            >
              {focused ? (
                <LinearGradient colors={p.accentGradient} style={[styles.circle, round]}>
                  {icon}
                </LinearGradient>
              ) : (
                <View style={[styles.circle, round, { backgroundColor: p.surfaceAlt }]}>{icon}</View>
              )}
              {badge ? (
                <View style={[styles.badge, { backgroundColor: p.ink, borderColor: p.surface }]}>
                  <AppText color={p.onInk} style={styles.badgeText}>
                    {badge}
                  </AppText>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: { height: BAR_HEIGHT, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 9, borderRadius: radius.pill, borderWidth: 1 },
  barTight: { gap: 2 },
  hit: { height: 60, alignItems: 'center', justifyContent: 'center' },
  circle: { alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 2, right: 0, minWidth: 20, height: 20, borderRadius: 10, borderWidth: 2, paddingHorizontal: 3, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 11, lineHeight: 14, fontWeight: '600' },
});
