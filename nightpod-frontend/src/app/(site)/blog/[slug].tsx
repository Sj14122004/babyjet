import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Grid, longDate, PostTeaser, RichText, Video } from '@/components/site/blocks';
import { LinkButton, TextLink } from '@/components/site/SiteLink';
import { Heading, PageIntro, Section, SitePage } from '@/components/site/SitePage';
import { AppText } from '@/components/ui/AppText';
import { Photo } from '@/components/ui/Photo';
import { LoadingView } from '@/components/ui/States';
import { mediaUrl, PHOTOS } from '@/constants/photos';
import { useLayout } from '@/hooks/useLayout';
import { useRemote } from '@/hooks/useRemote';
import { getPost } from '@/services/site.service';
import { radius, spacing } from '@/theme';

export default function Article() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { wide } = useLayout();
  const remote = useRemote((s) => getPost(String(slug), s), [slug]);
  const post = remote.data?.slug === slug ? remote.data : undefined;
  return (
    <SitePage title={post?.title ?? 'Blog'} description={() => post?.summary ?? ''}>
      {({ items }) =>
        remote.loading ? (
          <LoadingView label="Loading article…" />
        ) : !post ? (
          <Section>
            <PageIntro title="We can’t show this article" intro={remote.error ?? undefined} />
            <LinkButton href="/blog" title="See all articles" style={styles.start} />
          </Section>
        ) : (
          <>
            <Section narrow>
              <TextLink href="/blog">All articles</TextLink>
              <Heading level={1}>{post.title}</Heading>
              <AppText muted>
                {post.category}, {longDate(post.date)}
                {post.author ? `, by ${post.author}` : ''}
              </AppText>
              {post.image ? <Photo source={{ uri: mediaUrl(post.image) }} style={styles.cover} /> : null}
              <RichText source={post.body} />
              {post.video ? <Video link={post.video} title={post.title} /> : null}
            </Section>
            {items.post.length > 1 ? (
              <Section>
                <Heading>More to read</Heading>
                <Grid columns={wide ? 3 : 1} gap={spacing.xxl}>
                  {items.post
                    .filter((x) => x.slug !== slug)
                    .slice(0, 3)
                    .map((x) => (
                      <PostTeaser key={x.id} post={x} photo={PHOTOS.shop} />
                    ))}
                </Grid>
              </Section>
            ) : (
              <View />
            )}
          </>
        )
      }
    </SitePage>
  );
}

const styles = StyleSheet.create({
  start: { alignSelf: 'flex-start' },
  cover: { width: '100%', aspectRatio: 1.6, borderRadius: radius.lg },
});
