import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { PAGE_WIDTH, spacing } from '@/theme';
import type { SitePages } from '@/types/cms';
import { Brand } from '../nav/Brand';
import { AppText } from '../ui/AppText';
import { socialLinks } from './ContactDetails';
import { TextLink } from './SiteLink';

const GROUPS = [
  { title: 'Shop', links: [['Products', '/services'], ['Order supplies', '/start'], ['Create account', '/auth/register']] },
  { title: 'Company', links: [['About us', '/about'], ['Blog and news', '/blog'], ['Careers', '/careers'], ['Clients and partners', '/clients'], ['Reviews', '/testimonials']] },
  { title: 'Help', links: [['FAQs', '/faqs'], ['Contact us', '/contact'], ['Privacy policy', '/privacy'], ['Terms of service', '/terms']] },
] as const;

export function SiteFooter({ site }: { site?: SitePages['site'] }) {
  const p = useTheme();
  const { wide } = useLayout();
  const socials = site ? socialLinks(site) : [];
  return (
    <View role="contentinfo" style={{ backgroundColor: p.surface }}>
      <View style={styles.inner}>
        <View style={wide ? styles.columns : styles.stack}>
          <View style={[styles.brand, wide && styles.brandWide]}>
            <Brand link />
            {site?.footerText ? <AppText muted>{site.footerText}</AppText> : null}
            {site?.phone ? <TextLink href={`tel:${site.phone.replace(/[^\d+]/g, '')}`}>{site.phone}</TextLink> : null}
            {site?.email ? <TextLink href={`mailto:${site.email}`}>{site.email}</TextLink> : null}
            {socials.length ? (
              <View style={styles.socials}>
                {socials.map((s) => (
                  <TextLink key={s.name} href={s.href}>
                    {s.name}
                  </TextLink>
                ))}
              </View>
            ) : null}
          </View>
          <View style={styles.groups}>
            {GROUPS.map((g) => (
              <View key={g.title} style={styles.group}>
                <AppText variant="label">{g.title}</AppText>
                {g.links.map(([title, href]) => (
                  <TextLink key={href} href={href} muted>
                    {title}
                  </TextLink>
                ))}
              </View>
            ))}
          </View>
        </View>
        <AppText variant="small" muted>
          © {new Date().getFullYear()} BabyJet. We sell supplies and do not give medical advice. In an emergency in India, call 112.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  inner: { width: '100%', maxWidth: PAGE_WIDTH, alignSelf: 'center', paddingHorizontal: spacing.lg, paddingTop: 48, paddingBottom: spacing.xxl, gap: 40 },
  columns: { flexDirection: 'row', justifyContent: 'space-between', gap: 48 },
  stack: { gap: spacing.xxl },
  brand: { gap: spacing.sm, alignItems: 'flex-start' },
  brandWide: { width: 300 },
  socials: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg },
  groups: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 56, rowGap: spacing.xl },
  group: { minWidth: 132, gap: 2 },
});
