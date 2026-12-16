import { Ionicons } from '@expo/vector-icons';
import { usePathname } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/PreferencesContext';
import { PAGE_WIDTH, radius, spacing, TOUCH } from '@/theme';
import type { SitePages } from '@/types/cms';
import { Brand } from '../nav/Brand';
import { AppText } from '../ui/AppText';
import { CircleButton } from '../ui/CircleButton';
import { LinkButton, SiteLink } from './SiteLink';
import { useVideoWindow } from './VideoWindow';

const MAIN = [
  { href: '/services', title: 'Products' },
  { href: '/about', title: 'About us' },
  { href: '/blog', title: 'Blog' },
  { href: '/testimonials', title: 'Reviews' },
  { href: '/careers', title: 'Careers' },
  { href: '/faqs', title: 'FAQs' },
  { href: '/contact', title: 'Contact' },
];
const MENU = [{ href: '/', title: 'Home' }, ...MAIN.slice(0, 5), { href: '/clients', title: 'Clients and partners' }, ...MAIN.slice(5)];

const isCurrent = (href: string, path: string) => (href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`));

/** The public website's header: every main page, and the way into the shop or the admin panel. */
export function SiteHeader({ site }: { site?: SitePages['site'] }) {
  const p = useTheme();
  const path = usePathname();
  const { width } = useWindowDimensions();
  const { state } = useAuth();
  const video = useVideoWindow();
  const [open, setOpen] = useState(false);
  const full = width >= 1080;
  const role = state.status === 'signedIn' ? state.user.role : null;

  const account =
    role === null ? (
      <>
        <LinkButton href="/auth/login" title="Sign in" variant="secondary" small />
        <LinkButton href="/auth/register" title="Create account" small />
      </>
    ) : (
      <LinkButton href="/start" title={role === 'parent' ? 'Go to the shop' : role === 'delivery' ? 'My account' : 'Admin panel'} small />
    );

  const watch = (
    <Pressable accessibilityRole="button" accessibilityLabel="Watch video" onPress={video.open} style={({ pressed }) => [styles.watch, { borderColor: p.primary, opacity: pressed ? 0.75 : 1 }]}>
      <Ionicons name="play-circle" size={21} color={p.primary} />
      <AppText variant="label" color={p.primary}>
        {width < 360 ? 'Video' : 'Watch video'}
      </AppText>
    </Pressable>
  );

  return (
    <View style={[styles.wrap, { backgroundColor: p.background }]}>
      {site?.announcement ? (
        <View style={{ backgroundColor: p.primary }}>
          {site.announcementLink ? (
            <SiteLink href={site.announcementLink} style={styles.notice}>
              <AppText variant="small" color={p.onPrimary} center style={styles.underline}>
                {site.announcement}
              </AppText>
            </SiteLink>
          ) : (
            <View style={styles.notice}>
              <AppText variant="small" color={p.onPrimary} center>
                {site.announcement}
              </AppText>
            </View>
          )}
        </View>
      ) : null}
      <View style={styles.bar}>
        <Brand link />
        {full ? (
          <View role="navigation" aria-label="Main" style={styles.links}>
            {MAIN.map((l) => {
              const current = isCurrent(l.href, path);
              return (
                <SiteLink key={l.href} href={l.href} current={current} style={styles.link}>
                  <AppText variant="label" color={current ? p.primary : p.text} style={current && styles.current}>
                    {l.title}
                  </AppText>
                </SiteLink>
              );
            })}
          </View>
        ) : null}
        <View style={styles.actions}>
          {watch}
          {full ? account : <CircleButton icon={open ? 'close' : 'menu'} label={open ? 'Close menu' : 'Open menu'} onPress={() => setOpen((v) => !v)} />}
        </View>
      </View>
      {open && !full ? (
        <View role="navigation" aria-label="Main" style={[styles.menu, { borderTopColor: p.border }]}>
          {MENU.map((l) => {
            const current = isCurrent(l.href, path);
            return (
              <SiteLink key={l.href} href={l.href} current={current} onPress={() => setOpen(false)} style={[styles.row, { borderBottomColor: p.border }]}>
                <AppText color={current ? p.primary : p.text} style={current && styles.current}>
                  {l.title}
                </AppText>
              </SiteLink>
            );
          })}
          <View style={styles.menuActions}>{account}</View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { zIndex: 10 },
  notice: { paddingVertical: 9, paddingHorizontal: spacing.lg, alignItems: 'center' },
  underline: { textDecorationLine: 'underline' },
  bar: { width: '100%', maxWidth: PAGE_WIDTH, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.lg, paddingHorizontal: spacing.lg, paddingVertical: 13 },
  links: { flexDirection: 'row', gap: 2 },
  link: { height: 42, paddingHorizontal: 12, justifyContent: 'center' },
  current: { fontWeight: '600' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  watch: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 42, paddingLeft: 10, paddingRight: 14, borderRadius: radius.pill, borderWidth: 1 },
  menu: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, borderTopWidth: 1 },
  row: { minHeight: TOUCH, justifyContent: 'center', borderBottomWidth: 1 },
  menuActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingTop: spacing.lg },
});
