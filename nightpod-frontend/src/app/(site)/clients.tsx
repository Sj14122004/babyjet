import { View } from 'react-native';
import { ClientCard, Grid } from '@/components/site/blocks';
import { LinkButton } from '@/components/site/SiteLink';
import { Heading, PageIntro, Section, SitePage } from '@/components/site/SitePage';
import { AppText } from '@/components/ui/AppText';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { radius, spacing } from '@/theme';

export default function Clients() {
  const p = useTheme();
  const { wide } = useLayout();
  return (
    <SitePage title={(s) => s.pages.clients.title} description={(s) => s.pages.clients.intro}>
      {({ pages: { clients }, items: { client } }) => (
        <Section>
          <PageIntro title={clients.title} intro={clients.intro} />
          {client.length ? (
            <Grid columns={wide ? 3 : 1}>
              {client.map((c) => (
                <ClientCard key={c.id} client={c} />
              ))}
            </Grid>
          ) : (
            <AppText muted>We are just getting started. Our partners will be listed here.</AppText>
          )}
          {clients.inviteTitle ? (
            <View style={{ backgroundColor: p.primarySoft, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.md, alignItems: 'flex-start' }}>
              <Heading>{clients.inviteTitle}</Heading>
              {clients.inviteText ? <AppText>{clients.inviteText}</AppText> : null}
              <LinkButton href="/contact" title="Contact us" />
            </View>
          ) : null}
        </Section>
      )}
    </SitePage>
  );
}
