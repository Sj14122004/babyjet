import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Grid, ProductTeaser, RichText } from '@/components/site/blocks';
import { LinkButton } from '@/components/site/SiteLink';
import { Heading, PageIntro, Section, SitePage } from '@/components/site/SitePage';
import { AppText } from '@/components/ui/AppText';
import { Chip } from '@/components/ui/Chip';
import { Photo } from '@/components/ui/Photo';
import { CATEGORY_OPTIONS } from '@/constants';
import { CATEGORY_PHOTOS, mediaUrl } from '@/constants/photos';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { radius, spacing } from '@/theme';

export default function Services() {
  const p = useTheme();
  const { wide, columns } = useLayout();
  const params = useLocalSearchParams<{ category?: string }>();
  const category = CATEGORY_OPTIONS.some((c) => c.value === params.category) ? params.category! : '';
  return (
    <SitePage title={(s) => s.pages.services.title} description={(s) => s.pages.services.intro}>
      {({ pages: { services }, items, products }) => {
        const shown = products.filter((x) => !category || x.category === category);
        return (
          <>
            <Section>
              <PageIntro title={services.title} intro={services.intro} />
            </Section>
            <Section>
              <View style={styles.gap}>
                {services.productsTitle ? <Heading>{services.productsTitle}</Heading> : null}
                {services.productsText ? <AppText muted>{services.productsText}</AppText> : null}
              </View>
              <View style={styles.chips}>
                {CATEGORY_OPTIONS.map((c) => (
                  <Chip key={c.label} label={c.label} photo={CATEGORY_PHOTOS[c.value]} selected={category === c.value} onPress={() => router.setParams({ category: c.value })} />
                ))}
              </View>
              {shown.length ? (
                <Grid columns={columns}>
                  {shown.map((x) => (
                    <ProductTeaser key={x.id} product={x} />
                  ))}
                </Grid>
              ) : (
                <AppText muted>Nothing in this category right now. Please check again soon.</AppText>
              )}
              <AppText variant="small" muted>
                Pictures are for illustration. The pack you receive may look different.
              </AppText>
            </Section>
            {items.service.length ? (
              <View style={{ backgroundColor: p.surface }}>
                <Section>
                  <Heading>Services</Heading>
                  <Grid columns={wide ? Math.min(items.service.length, 3) : 1} gap={spacing.xxl}>
                    {items.service.map((s) => (
                      <View key={s.id} style={styles.service}>
                        {s.image ? <Photo source={{ uri: mediaUrl(s.image) }} style={styles.photo} /> : <Ionicons name={(s.icon || 'sparkles-outline') as 'sparkles-outline'} size={32} color={p.primary} />}
                        <Heading level={3}>{s.title}</Heading>
                        {s.price ? (
                          <AppText variant="label" color={p.primary}>
                            {s.price}
                          </AppText>
                        ) : null}
                        <AppText>{s.summary}</AppText>
                        {s.details ? <RichText source={s.details} /> : null}
                      </View>
                    ))}
                  </Grid>
                </Section>
              </View>
            ) : null}
            <Section>
              <View style={styles.chips}>
                <LinkButton href="/start" title="Order supplies" />
                <LinkButton href="/contact" title="Suggest a product" variant="secondary" />
              </View>
            </Section>
          </>
        );
      }}
    </SitePage>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  service: { gap: spacing.md },
  photo: { width: '100%', aspectRatio: 1.5, borderRadius: radius.lg },
});
