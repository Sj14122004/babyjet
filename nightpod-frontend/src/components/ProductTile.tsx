import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useCart } from '@/context/CartContext';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { maxQuantityFor } from '@/lib/cart';
import { formatInr } from '@/lib/money';
import { radius, spacing } from '@/theme';
import type { Product } from '@/types';
import { StockBadge } from './ProductCard';
import { AppText } from './ui/AppText';
import { CircleButton } from './ui/CircleButton';

/** A product in the shopping grid, with one-tap add to cart. */
export function ProductTile({ product }: { product: Product }) {
  const p = useTheme();
  const cart = useCart();
  const { wide } = useLayout();
  const inCart = cart.items.find((i) => i.productId === product._id)?.quantity ?? 0;
  const out = !product.isActive || product.stockQuantity < 1;
  return (
    <View style={[styles.card, { backgroundColor: p.surface }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${product.name}, ${formatInr(product.price)}, ${out ? 'out of stock' : 'in stock'}`}
        onPress={() => router.push(`/parent/product/${product._id}`)}
        style={({ pressed }) => [styles.main, pressed && { opacity: 0.8 }]}
      >
        <View style={[styles.picture, { backgroundColor: p.surfaceAlt }]}>
          <AppText style={wide ? styles.emojiWide : styles.emoji}>{product.imageEmoji}</AppText>
          {product.stockQuantity <= 5 || out ? (
            <View style={styles.flag}>
              <StockBadge product={product} />
            </View>
          ) : null}
        </View>
        <View style={styles.text}>
          <AppText variant="label" numberOfLines={2} style={wide ? undefined : styles.name}>
            {product.name}
          </AppText>
          <AppText variant="caption" muted numberOfLines={1}>
            {product.ageSuitability || ' '}
          </AppText>
          <AppText variant="heading" style={styles.price}>
            {formatInr(product.price)}
          </AppText>
        </View>
      </Pressable>
      <View style={styles.add}>
        <CircleButton
          tone="ink"
          size={42}
          icon="cart-outline"
          label={`Add ${product.name} to cart`}
          badge={inCart}
          disabled={out || inCart >= maxQuantityFor(product.stockQuantity)}
          onPress={() => cart.add(product, 1)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: radius.lg, padding: 8 },
  main: { flex: 1 },
  picture: { aspectRatio: 1.35, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 58, lineHeight: 72 },
  emojiWide: { fontSize: 92, lineHeight: 114 },
  flag: { position: 'absolute', top: 8, left: 8 },
  text: { paddingHorizontal: 6, paddingTop: 10, paddingBottom: 6, gap: 2 },
  name: { minHeight: 40 },
  price: { marginTop: spacing.sm, lineHeight: 30, paddingRight: 48 },
  add: { position: 'absolute', right: 12, bottom: 14 },
});
