import { Ionicons } from '@expo/vector-icons';
import { createElement, useState, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { mediaUrl, productPhoto } from '@/constants/photos';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { formatInr } from '@/lib/money';
import { parseRichText } from '@/lib/richText';
import { videoEmbedUrl } from '@/lib/video';
import { radius, spacing, TOUCH } from '@/theme';
import type { Client, Faq, IconPoint, PostSummary, SiteProduct, Testimonial } from '@/types/cms';
import { AppText } from '../ui/AppText';
import { Badge } from '../ui/Badge';
import { Photo } from '../ui/Photo';
import { SiteLink, TextLink } from './SiteLink';
import { Heading } from './SitePage';

export const longDate = (iso: string): string => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

/** Equal columns that wrap. The last row keeps the same column width. */
export function Grid({ children, columns, gap = spacing.xl }: { children: ReactNode[]; columns: number; gap?: number }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -gap / 2 }}>
      {children.map((child, i) => (
        <View key={i} style={{ width: `${100 / columns}%`, padding: gap / 2 }}>
          {child}
        </View>
      ))}
    </View>
  );
}

export function RichText({ source }: { source: string }) {
  const p = useTheme();
  return (
    <View style={styles.rich}>
      {parseRichText(source).map((b, i) =>
        b.type === 'heading' ? (
          <View key={i} style={styles.richHeading}>
            <Heading level={3}>{b.text}</Heading>
          </View>
        ) : b.type === 'text' ? (
          <AppText key={i} style={styles.prose}>
            {b.text}
          </AppText>
        ) : (
          <View key={i} role="list" style={styles.bullets}>
            {b.items.map((item, n) => (
              <View key={n} role="listitem" style={styles.bullet}>
                <View style={[styles.dot, { backgroundColor: p.primary }]} />
                <AppText style={[styles.prose, styles.flex]}>{item}</AppText>
              </View>
            ))}
          </View>
        ),
      )}
    </View>
  );
}

/** A YouTube or Vimeo player on the website, and a link to the video in the phone app. */
export function Video({ link, title }: { link: string; title: string }) {
  const src = videoEmbedUrl(link);
  if (!src) return null;
  if (Platform.OS !== 'web') return <TextLink href={link}>Watch the video</TextLink>;
  return (
    <View style={styles.video}>
      {createElement('iframe', { src, title, loading: 'lazy', allowFullScreen: true, allow: 'fullscreen; picture-in-picture', referrerPolicy: 'strict-origin-when-cross-origin', style: { border: 0, width: '100%', height: '100%' } })}
    </View>
  );
}

export function Points({ points, columns }: { points: IconPoint[]; columns: number }) {
  const p = useTheme();
  return (
    <Grid columns={columns}>
      {points.map((x) => (
        <View key={x.title} style={styles.point}>
          <Ionicons name={x.icon as keyof typeof Ionicons.glyphMap} size={28} color={p.primary} />
          <View style={styles.pointText}>
            <Heading level={3}>{x.title}</Heading>
            {x.text ? <AppText muted>{x.text}</AppText> : null}
          </View>
        </View>
      ))}
    </Grid>
  );
}

/** A product on the public website. It leads to the shop, which asks visitors to sign in first. */
export function ProductTeaser({ product }: { product: SiteProduct }) {
  const p = useTheme();
  return (
    <SiteLink href={`/start?product=${product.id}`} label={`${product.name}, ${formatInr(product.price)}, ${product.inStock ? 'in stock' : 'out of stock'}`} style={styles.product}>
      <View>
        <Photo source={productPhoto(product)} style={styles.productPhoto} />
        {product.inStock ? null : (
          <View style={styles.flag}>
            <Badge label="Out of stock" bg={p.dangerSoft} fg={p.danger} />
          </View>
        )}
      </View>
      <AppText variant="label">{product.name}</AppText>
      {product.ageSuitability ? (
        <AppText variant="small" muted>
          {product.ageSuitability}
        </AppText>
      ) : null}
      <AppText variant="heading">{formatInr(product.price)}</AppText>
    </SiteLink>
  );
}

export function PostTeaser({ post, photo }: { post: PostSummary; photo: Parameters<typeof Photo>[0]['source'] }) {
  return (
    <SiteLink href={`/blog/${post.slug}`} style={styles.post}>
      <Photo source={post.image ? { uri: mediaUrl(post.image) } : photo} style={styles.postPhoto} />
      <AppText variant="small" muted>
        {post.category}, {longDate(post.date)}
      </AppText>
      <Heading level={3}>{post.title}</Heading>
      <AppText muted>{post.summary}</AppText>
    </SiteLink>
  );
}

export function Review({ review }: { review: Testimonial }) {
  const p = useTheme();
  return (
    <View style={[styles.review, { backgroundColor: p.surface }]}>
      {review.rating ? (
        <View accessible accessibilityLabel={`${review.rating} out of 5`} style={styles.stars}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Ionicons key={n} name={n <= review.rating! ? 'star' : 'star-outline'} size={18} color={p.primary} />
          ))}
        </View>
      ) : null}
      <AppText style={styles.quote}>{review.quote}</AppText>
      <View style={styles.person}>
        {review.photo ? <Photo source={{ uri: mediaUrl(review.photo) }} alt={review.name} style={styles.face} /> : null}
        <View style={styles.flex}>
          <AppText variant="label">{review.name}</AppText>
          {review.role ? (
            <AppText variant="small" muted>
              {review.role}
            </AppText>
          ) : null}
        </View>
      </View>
    </View>
  );
}

export function ClientCard({ client }: { client: Client }) {
  const p = useTheme();
  return (
    <View style={[styles.client, { backgroundColor: p.surface }]}>
      {client.logo ? <Photo source={{ uri: mediaUrl(client.logo) }} alt={`${client.name} logo`} contain style={styles.logo} /> : null}
      <View style={styles.clientText}>
        <Heading level={3}>{client.name}</Heading>
        <AppText variant="small" muted>
          {client.type}
        </AppText>
      </View>
      {client.text ? <AppText>{client.text}</AppText> : null}
      {client.link ? <TextLink href={client.link}>Visit website</TextLink> : null}
    </View>
  );
}

/** Questions that open one at a time when pressed. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  const p = useTheme();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <View style={[styles.faqs, { borderTopColor: p.border }]}>
      {faqs.map((f) => {
        const shown = open === f.id;
        return (
          <View key={f.id} style={[styles.faq, { borderBottomColor: p.border }]}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: shown }} onPress={() => setOpen(shown ? null : f.id)} style={styles.question}>
              <AppText variant="heading" style={styles.flex}>
                {f.question}
              </AppText>
              <Ionicons name={shown ? 'remove' : 'add'} size={22} color={p.primary} />
            </Pressable>
            {shown ? <AppText style={[styles.prose, styles.answer]}>{f.answer}</AppText> : null}
          </View>
        );
      })}
    </View>
  );
}

/** Two columns on a laptop, stacked on a phone. */
export function Split({ left, right, even }: { left: ReactNode; right: ReactNode; even?: boolean }) {
  const { wide } = useLayout();
  return (
    <View style={wide ? styles.split : styles.stack}>
      <View style={[styles.stackTight, wide && styles.flex]}>{left}</View>
      <View style={[styles.stackTight, wide && (even ? styles.flex : styles.side)]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  rich: { gap: spacing.lg },
  richHeading: { paddingTop: spacing.sm },
  prose: { fontSize: 17, lineHeight: 27 },
  bullets: { gap: spacing.sm },
  bullet: { flexDirection: 'row', gap: spacing.md },
  dot: { width: 7, height: 7, borderRadius: 4, marginTop: 10 },
  video: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: '#000' },
  point: { flexDirection: 'row', gap: spacing.lg },
  pointText: { flex: 1, gap: spacing.xs },
  product: { gap: 4 },
  productPhoto: { width: '100%', aspectRatio: 1, borderRadius: radius.md, marginBottom: spacing.sm },
  flag: { position: 'absolute', top: 10, left: 10 },
  post: { gap: spacing.sm },
  postPhoto: { width: '100%', aspectRatio: 1.5, borderRadius: radius.lg, marginBottom: spacing.xs },
  review: { borderRadius: radius.lg, padding: spacing.xl, gap: spacing.lg },
  stars: { flexDirection: 'row', gap: 3 },
  quote: { fontSize: 18, lineHeight: 28 },
  person: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  face: { width: 48, height: 48, borderRadius: 24 },
  client: { borderRadius: radius.lg, padding: spacing.xl, gap: spacing.md, flex: 1 },
  logo: { width: '100%', height: 72 },
  clientText: { gap: 2 },
  faqs: { borderTopWidth: 1 },
  faq: { borderBottomWidth: 1 },
  question: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, minHeight: TOUCH + 14, paddingVertical: spacing.md },
  answer: { paddingBottom: spacing.xl, maxWidth: 680 },
  split: { flexDirection: 'row', alignItems: 'flex-start', gap: 72 },
  stack: { gap: spacing.xxl },
  stackTight: { gap: spacing.xl },
  side: { width: 400 },
});
