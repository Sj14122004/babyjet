import { StyleSheet, View, Pressable } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { formatInr } from '@/lib/money';
import { radius, spacing } from '@/theme';
import type { Product } from '@/types';
import { AppText } from './ui/AppText';
import { Badge } from './ui/Badge';
import { Card } from './ui/Card';

export function StockBadge({ product }: { product: Product }) {
  const p = useTheme();
  if (!product.isActive) return <Badge label="Disabled" bg={p.surfaceAlt} fg={p.textMuted} />;
  if (product.stockQuantity < 1) return <Badge label="Out of stock" bg={p.dangerSoft} fg={p.danger} />;
  if (product.stockQuantity <= 5) return <Badge label={`Only ${product.stockQuantity} left`} bg={p.warningSoft} fg={p.warning} />;
  return <Badge label="In stock" bg={p.successSoft} fg={p.success} />;
}

/** A product row for the shop's inventory. `footer` sits outside the pressable so its controls stay separate. */
export function ProductCard({ product, onPress, footer }: { product: Product; onPress: () => void; footer?: React.ReactNode }) {
  const p = useTheme();
  return (
    <Card style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${product.name}, ${formatInr(product.price)}, ${product.stockQuantity < 1 ? 'out of stock' : 'in stock'}`}
        onPress={onPress}
        style={styles.row}
      >
        <View style={[styles.emoji, { backgroundColor: p.surfaceAlt }]}>
          <AppText style={styles.emojiText}>{product.imageEmoji}</AppText>
        </View>
        <View style={styles.body}>
          <AppText variant="label" numberOfLines={2}>
            {product.name}
          </AppText>
          {product.ageSuitability ? (
            <AppText variant="caption" muted numberOfLines={1}>
              {product.ageSuitability}
            </AppText>
          ) : null}
          <View style={styles.meta}>
            <AppText variant="heading">{formatInr(product.price)}</AppText>
            <StockBadge product={product} />
          </View>
        </View>
      </Pressable>
      {footer}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, padding: 10, paddingRight: spacing.lg },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  emoji: { width: 88, height: 88, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  emojiText: { fontSize: 42, lineHeight: 52 },
  body: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
});
