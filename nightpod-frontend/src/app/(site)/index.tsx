import { LinearGradient } from 'expo-linear-gradient';
import { Redirect } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';
import { EmergencyNotice } from '@/components/EmergencyNotice';
import { ClientCard, FaqList, Grid, Points, PostTeaser, ProductTeaser, Review, Split, Video } from '@/components/site/blocks';
import { LinkButton, SiteLink, TextLink } from '@/components/site/SiteLink';
import { Heading, Section, SitePage } from '@/components/site/SitePage';
import { AppText } from '@/components/ui/AppText';
import { Photo } from '@/components/ui/Photo';
import { CATEGORY_OPTIONS } from '@/constants';
import { CATEGORY_PHOTOS, mediaUrl, PHOTOS } from '@/constants/photos';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { lightPalette, PAGE_WIDTH, radius, spacing } from '@/theme';
import type { SiteData } from '@/types/cms';

export default function Home() {
  // The phone app opens on its own welcome screen.
  if (Platform.OS !== 'web') return <Redirect href="/start" />;
  return (
    <SitePage title="BabyJet" description={(s) => s.pages.home.heroText}>
      {(site) => <Landing site={site} />}
    </SitePage>
  );
}

function Landing({ site }: { site: SiteData }) {
  const p = useTheme();
  const { wide, columns } = useLayout();
  const { home } = site.pages;
  const { testimonial, client, post, faq } = site.items;
  const products = [...site.products].sort((a, b) => Number(b.inStock) - Number(a.inStock)).slice(0, columns === 3 ? 6 : columns * 2);
  const ink = wide ? lightPalette.text : p.text;

  return (
    <>
      <View style={wide && styles.heroWide}>
        <Photo source={home.heroImage ? { uri: mediaUrl(home.heroImage) } : wide ? PHOTOS.heroWide : PHOTOS.hero} alt="Diapers, wipes, a baby bottle and a knitted bear next to a delivery bag" style={wide ? StyleSheet.absoluteFill : styles.heroPhoto} />
        {wide && home.heroImage ? <LinearGradient colors={['rgba(213,239,234,0.96)', 'rgba(213,239,234,0.75)', 'rgba(213,239,234,0)']} start={{ x: 0, y: 0 }} end={{ x: 0.75, y: 0 }} style={StyleSheet.absoluteFill} /> : null}
        <View style={styles.heroInner}>
          <View style={[styles.heroCopy, wide && styles.heroCopyWide]}>
            <AppText role="heading" aria-level={1} color={ink} style={[styles.heroTitle, wide && styles.heroTitleWide]}>
              {home.heroTitle}
            </AppText>
            {home.heroText ? (
              <AppText color={ink} style={styles.lead}>
                {home.heroText}
              </AppText>
            ) : null}
            <View style={styles.buttons}>
              <LinkButton href="/start" title="Order supplies" on={wide ? 'light' : undefined} />
              <LinkButton href="/services" title="See products" variant="secondary" on={wide ? 'light' : undefined} />
            </View>
          </View>
        </View>
      </View>

      <Section>
        <View style={styles.categories}>
          {CATEGORY_OPTIONS.filter((c) => c.value !== '').map((c) => (
            <SiteLink key={c.value} href={`/services?category=${c.value}`} style={[styles.category, { width: wide ? '18.4%' : '47.8%' }]}>
              <Photo source={CATEGORY_PHOTOS[c.value]} style={styles.categoryPhoto} />
              <AppText variant="heading">{c.label}</AppText>
            </SiteLink>
          ))}
        </View>
      </Section>

      {home.steps.length ? (
        <View style={{ backgroundColor: p.surface }}>
          <Section>
            {home.stepsTitle ? <Heading>{home.stepsTitle}</Heading> : null}
            <Grid columns={wide ? Math.min(home.steps.length, 3) : 1} gap={spacing.xxl}>
              {home.steps.map((s, i) => (
                <View key={i} style={styles.step}>
                  <AppText color={p.primary} style={styles.number}>
                    {i + 1}
                  </AppText>
                  <Heading level={3}>{s.title}</Heading>
                  {s.text ? <AppText muted>{s.text}</AppText> : null}
                </View>
              ))}
            </Grid>
          </Section>
        </View>
      ) : null}

      {products.length ? (
        <Section>
          <View style={styles.between}>
            <Heading>On the shelf now</Heading>
            <TextLink href="/services" strong>
              All products
            </TextLink>
          </View>
          <Grid columns={columns}>
            {products.map((x) => (
              <ProductTeaser key={x.id} product={x} />
            ))}
          </Grid>
        </Section>
      ) : null}

      {home.visionTitle ? (
        <View style={[styles.night, wide && styles.nightWide]}>
          <Photo source={PHOTOS.night} style={StyleSheet.absoluteFill} />
          <LinearGradient colors={['rgba(5,18,20,0.9)', 'rgba(5,18,20,0.55)', 'rgba(5,18,20,0.1)']} start={{ x: 0, y: 0 }} end={wide ? { x: 1, y: 0 } : { x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
          <Section>
            <View style={styles.nightCopy}>
              <Heading color="#FFFFFF">{home.visionTitle}</Heading>
              {home.visionText ? (
                <AppText color="#E6F2F0" style={styles.lead}>
                  {home.visionText}
                </AppText>
              ) : null}
              <LinkButton href="/about" title="About BabyJet" variant="secondary" on="light" style={styles.start} />
            </View>
          </Section>
        </View>
      ) : null}

      {home.points.length ? (
        <Section>
          {home.pointsTitle ? <Heading>{home.pointsTitle}</Heading> : null}
          <Points points={home.points} columns={wide ? 2 : 1} />
        </Section>
      ) : null}

      {home.video ? (
        <Section>
          <Video link={home.video} title="BabyJet video" />
        </Section>
      ) : null}

      {testimonial.length ? (
        <Section>
          <View style={styles.between}>
            <Heading>{site.pages.testimonials.title}</Heading>
            <TextLink href="/testimonials" strong>
              All reviews
            </TextLink>
          </View>
          <Grid columns={wide ? Math.min(testimonial.length, 3) : 1}>
            {testimonial.slice(0, 3).map((r) => (
              <Review key={r.id} review={r} />
            ))}
          </Grid>
        </Section>
      ) : null}

      {client.length ? (
        <Section>
          <View style={styles.between}>
            <Heading>{site.pages.clients.title}</Heading>
            <TextLink href="/clients" strong>
              See all
            </TextLink>
          </View>
          <Grid columns={wide ? 3 : 1}>
            {client.slice(0, 3).map((c) => (
              <ClientCard key={c.id} client={c} />
            ))}
          </Grid>
        </Section>
      ) : null}

      {post.length ? (
        <Section>
          <View style={styles.between}>
            <Heading>{site.pages.blog.title}</Heading>
            <TextLink href="/blog" strong>
              All articles
            </TextLink>
          </View>
          <Grid columns={wide ? Math.max(2, Math.min(post.length, 3)) : 1} gap={spacing.xxl}>
            {post.slice(0, 3).map((x) => (
              <PostTeaser key={x.id} post={x} photo={PHOTOS.shop} />
            ))}
          </Grid>
        </Section>
      ) : null}

      {faq.length ? (
        <Section>
          <Split
            even
            left={
              <>
                <Heading>{site.pages.faqs.title}</Heading>
                {site.pages.faqs.intro ? <AppText muted>{site.pages.faqs.intro}</AppText> : null}
                <View style={styles.buttons}>
                  <LinkButton href="/faqs" title="All questions" variant="secondary" />
                  <LinkButton href="/contact" title="Contact us" variant="secondary" />
                </View>
              </>
            }
            right={<FaqList faqs={faq.slice(0, 5)} />}
          />
        </Section>
      ) : null}

      <Section>
        {home.closingTitle ? (
          <View style={[styles.closing, wide && styles.closingWide, { backgroundColor: p.primary }]}>
            <View style={styles.closingCopy}>
              <Heading color={p.onPrimary}>{home.closingTitle}</Heading>
              {home.closingText ? <AppText color={p.onPrimary}>{home.closingText}</AppText> : null}
            </View>
            <LinkButton href="/start" title="Order supplies" variant="secondary" style={styles.start} />
          </View>
        ) : null}
        <EmergencyNotice />
      </Section>
    </>
  );
}

const styles = StyleSheet.create({
  heroWide: { minHeight: 560, justifyContent: 'center' },
  heroPhoto: { width: '100%', aspectRatio: 1.35 },
  heroInner: { width: '100%', maxWidth: PAGE_WIDTH, alignSelf: 'center', paddingHorizontal: spacing.lg },
  heroCopy: { gap: spacing.lg, paddingVertical: spacing.xl },
  heroCopyWide: { width: '48%', gap: spacing.xl, paddingVertical: 56 },
  heroTitle: { fontSize: 40, lineHeight: 43, fontWeight: '600', letterSpacing: -1.2 },
  heroTitleWide: { fontSize: 66, lineHeight: 67, letterSpacing: -2.4 },
  lead: { fontSize: 18, lineHeight: 28 },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  start: { alignSelf: 'flex-start' },
  categories: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.lg },
  category: { gap: spacing.sm },
  categoryPhoto: { width: '100%', aspectRatio: 1, borderRadius: radius.lg },
  step: { gap: spacing.xs },
  number: { fontSize: 54, lineHeight: 60, fontWeight: '600', letterSpacing: -2 },
  between: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', columnGap: spacing.xl, rowGap: spacing.xs },
  night: { minHeight: 440, marginVertical: spacing.lg, backgroundColor: '#0A1B1D' },
  nightWide: { minHeight: 520, justifyContent: 'center' },
  nightCopy: { maxWidth: 520, gap: spacing.lg },
  closing: { borderRadius: radius.xl, padding: spacing.xl, gap: spacing.xl },
  closingWide: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 48, paddingVertical: 44 },
  closingCopy: { flexShrink: 1, gap: spacing.sm },
});
