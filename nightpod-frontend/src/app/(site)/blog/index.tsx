import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Grid, PostTeaser } from '@/components/site/blocks';
import { PageIntro, Section, SitePage } from '@/components/site/SitePage';
import { AppText } from '@/components/ui/AppText';
import { Chip } from '@/components/ui/Chip';
import { PHOTOS } from '@/constants/photos';
import { useLayout } from '@/hooks/useLayout';
import { spacing } from '@/theme';

export default function Blog() {
  const { wide } = useLayout();
  const [category, setCategory] = useState('');
  return (
    <SitePage title={(s) => s.pages.blog.title} description={(s) => s.pages.blog.intro}>
      {({ pages: { blog }, items: { post } }) => {
        const categories = [...new Set(post.map((x) => x.category))];
        const shown = post.filter((x) => !category || x.category === category);
        return (
          <Section>
            <PageIntro title={blog.title} intro={blog.intro} />
            {categories.length > 1 ? (
              <View style={styles.chips}>
                {['', ...categories].map((c) => (
                  <Chip key={c} label={c || 'All'} selected={category === c} onPress={() => setCategory(c)} />
                ))}
              </View>
            ) : null}
            {shown.length ? (
              <Grid columns={wide ? Math.max(2, Math.min(shown.length, 3)) : 1} gap={spacing.xxl}>
                {shown.map((x) => (
                  <PostTeaser key={x.id} post={x} photo={PHOTOS.shop} />
                ))}
              </Grid>
            ) : (
              <AppText muted>No articles yet. Please check again soon.</AppText>
            )}
          </Section>
        );
      }}
    </SitePage>
  );
}

const styles = StyleSheet.create({ chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm } });
