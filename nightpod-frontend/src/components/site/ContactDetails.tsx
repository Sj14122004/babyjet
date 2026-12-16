import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { spacing } from '@/theme';
import type { SitePages } from '@/types/cms';
import { AppText } from '../ui/AppText';
import { TextLink } from './SiteLink';

type Site = SitePages['site'];

export const socialLinks = (s: Site) =>
  [
    { name: 'Instagram', href: s.instagram },
    { name: 'Facebook', href: s.facebook },
    { name: 'LinkedIn', href: s.linkedin },
    { name: 'YouTube', href: s.youtube },
    { name: 'X', href: s.x },
  ].filter((x) => x.href);

const digits = (v: string) => v.replace(/[^\d+]/g, '');

/** Everything the admin has filled in under Company details. Empty values are left out. */
export function ContactDetails({ site }: { site: Site }) {
  const p = useTheme();
  const rows: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string; href?: string }[] = [
    { icon: 'call-outline' as const, label: 'Phone', value: site.phone, href: `tel:${digits(site.phone)}` },
    { icon: 'logo-whatsapp' as const, label: 'WhatsApp', value: site.whatsapp, href: `https://wa.me/${digits(site.whatsapp).replace('+', '')}` },
    { icon: 'mail-outline' as const, label: 'Email', value: site.email, href: `mailto:${site.email}` },
    { icon: 'location-outline' as const, label: 'Address', value: site.address },
    { icon: 'time-outline' as const, label: 'Opening hours', value: site.hours },
  ].filter((r) => r.value);
  const socials = socialLinks(site);
  if (!rows.length && !socials.length && !site.mapLink) return null;

  return (
    <View style={styles.list}>
      {rows.map((r) => (
        <View key={r.label} style={styles.row}>
          <Ionicons name={r.icon} size={22} color={p.primary} />
          <View style={styles.text}>
            <AppText variant="small" muted>
              {r.label}
            </AppText>
            {r.href ? (
              <TextLink href={r.href} strong color={p.text}>
                {r.value}
              </TextLink>
            ) : (
              <AppText>{r.value}</AppText>
            )}
          </View>
        </View>
      ))}
      {site.mapLink ? <TextLink href={site.mapLink}>Open in Google Maps</TextLink> : null}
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
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.lg },
  row: { flexDirection: 'row', gap: spacing.md },
  text: { flex: 1, gap: 2 },
  socials: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg },
});
