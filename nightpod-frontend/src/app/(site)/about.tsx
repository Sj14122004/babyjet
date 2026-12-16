import { StyleSheet, View } from 'react-native';
import { Grid, Points, RichText, Split } from '@/components/site/blocks';
import { LinkButton, TextLink } from '@/components/site/SiteLink';
import { Heading, PageIntro, Section, SitePage } from '@/components/site/SitePage';
import { AppText } from '@/components/ui/AppText';
import { Photo } from '@/components/ui/Photo';
import { mediaUrl, PHOTOS } from '@/constants/photos';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { radius, spacing } from '@/theme';

export default function About() {
  const p = useTheme();
  const { wide } = useLayout();
  return (
    <SitePage title={(s) => s.pages.about.title} description={(s) => s.pages.about.intro}>
      {({ pages: { about }, items }) => (
        <>
          <Section>
            <PageIntro title={about.title} intro={about.intro} />
            <Photo source={about.image ? { uri: mediaUrl(about.image) } : PHOTOS.shop} alt={about.image ? undefined : 'Shelves with baby supplies in a small shop'} style={[styles.photo, wide && styles.photoWide]} />
          </Section>
          <Section>
            <Split
              left={<RichText source={about.story} />}
              right={
                <>
                  {about.mission ? (
                    <View style={styles.gap}>
                      <Heading level={2}>Our mission</Heading>
                      <AppText style={styles.prose}>{about.mission}</AppText>
                    </View>
                  ) : null}
                  {about.vision ? (
                    <View style={styles.gap}>
                      <Heading level={2}>Our vision</Heading>
                      <AppText style={styles.prose}>{about.vision}</AppText>
                    </View>
                  ) : null}
                </>
              }
            />
          </Section>
          {about.values.length ? (
            <View style={{ backgroundColor: p.surface }}>
              <Section>
                <Heading>What we care about</Heading>
                <Points points={about.values} columns={wide ? 3 : 1} />
              </Section>
            </View>
          ) : null}
          {items.milestone.length ? (
            <Section>
              <Heading>Our journey</Heading>
              <View>
                {items.milestone.map((m) => (
                  <View key={m.id} style={[styles.milestone, { borderTopColor: p.border }]}>
                    <AppText variant="heading" color={p.primary} style={styles.when}>
                      {m.when}
                    </AppText>
                    <View style={styles.milestoneText}>
                      <AppText variant="heading">{m.title}</AppText>
                      {m.text ? <AppText muted>{m.text}</AppText> : null}
                    </View>
                  </View>
                ))}
              </View>
            </Section>
          ) : null}
          {items.team.length ? (
            <Section>
              <Heading>Our team</Heading>
              <Grid columns={wide ? 4 : 2}>
                {items.team.map((t) => (
                  <View key={t.id} style={styles.member}>
                    {t.photo ? <Photo source={{ uri: mediaUrl(t.photo) }} alt={t.name} style={styles.face} /> : null}
                    <AppText variant="heading">{t.name}</AppText>
                    <AppText variant="small" muted>
                      {t.role}
                    </AppText>
                    {t.bio ? <AppText variant="small">{t.bio}</AppText> : null}
                    {t.link ? <TextLink href={t.link}>LinkedIn</TextLink> : null}
                  </View>
                ))}
              </Grid>
            </Section>
          ) : null}
          <Section>
            <View style={styles.buttons}>
              <LinkButton href="/services" title="See products" />
              <LinkButton href="/contact" title="Contact us" variant="secondary" />
              <LinkButton href="/clients" title="Clients and partners" variant="secondary" />
              <LinkButton href="/careers" title="Work with us" variant="secondary" />
            </View>
          </Section>
        </>
      )}
    </SitePage>
  );
}

const styles = StyleSheet.create({
  photo: { width: '100%', aspectRatio: 1.5, borderRadius: radius.lg },
  photoWide: { aspectRatio: 2.4, borderRadius: radius.xl },
  gap: { gap: spacing.sm },
  prose: { fontSize: 17, lineHeight: 27 },
  milestone: { flexDirection: 'row', gap: spacing.xl, borderTopWidth: 1, paddingVertical: spacing.lg },
  when: { width: 110 },
  milestoneText: { flex: 1, gap: 4 },
  member: { gap: 4 },
  face: { width: '100%', aspectRatio: 1, borderRadius: radius.lg, marginBottom: spacing.sm },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
