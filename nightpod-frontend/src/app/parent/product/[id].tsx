import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { EmergencyNotice } from '@/components/EmergencyNotice';
import { StockBadge } from '@/components/ProductCard';
import { AppText } from '@/components/ui/AppText';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Photo } from '@/components/ui/Photo';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { Screen } from '@/components/ui/Screen';
import { ErrorState, LoadingView } from '@/components/ui/States';
import { productPhoto } from '@/constants/photos';
import { useCart } from '@/context/CartContext';
import { useLayout } from '@/hooks/useLayout';
import { useRemote } from '@/hooks/useRemote';
import { maxQuantityFor } from '@/lib/cart';
import { formatInr } from '@/lib/money';
import * as productService from '@/services/product.service';
import { radius, spacing } from '@/theme';

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const cart = useCart();
  const { wide } = useLayout();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const remote = useRemote((s) => productService.getProduct(String(id), s), [id]);

  if (remote.loading) return <LoadingView label="Loading product…" />;
  if (!remote.data) return <ErrorState message={remote.error ?? 'Product not found.'} onRetry={remote.reload} />;
  const product = remote.data;
  const max = maxQuantityFor(product.stockQuantity);
  const inCart = cart.items.find((i) => i.productId === product._id)?.quantity ?? 0;
  const available = product.isActive && product.stockQuantity > 0;
  const expiry = product.expiryDate ? new Date(product.expiryDate) : null;

  const add = () => {
    cart.add(product, qty);
    setAdded(true);
  };

  return (
    <Screen scroll edges={['left', 'right', 'bottom']} refreshing={remote.refreshing} onRefresh={remote.refresh}>
      <View style={wide ? styles.wide : styles.gap}>
        <View style={[styles.gapSm, wide && styles.info]}>
          <Photo source={productPhoto(product)} alt={product.name} style={[styles.hero, wide && styles.heroWide]} />
          <AppText variant="caption" muted>
            The picture is for illustration. The pack you receive may look different.
          </AppText>
        </View>
        <View style={[styles.gap, wide && styles.info]}>
          <AppText variant={wide ? 'display' : 'title'}>{product.name}</AppText>
          <View style={styles.row}>
            <AppText variant="title">{formatInr(product.price)}</AppText>
            <StockBadge product={product} />
          </View>
          <AppText>{product.description}</AppText>
          {product.ageSuitability ? (
            <AppText variant="small" muted>
              Suitable for: {product.ageSuitability}
            </AppText>
          ) : null}
          {expiry && !Number.isNaN(expiry.getTime()) ? (
            <AppText variant="small" muted>
              Best before: {expiry.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </AppText>
          ) : null}
          {product.warnings ? <Banner tone="warning" message={`Safety note: ${product.warnings}`} /> : null}

          {available ? (
            <>
              <View style={styles.row}>
                <AppText variant="label">Quantity</AppText>
                <QuantityStepper value={qty} max={max} onChange={setQty} label={product.name} />
              </View>
              {inCart > 0 ? <AppText variant="small" muted>{inCart} already in your cart</AppText> : null}
              {added ? <Banner tone="success" message="Added to your cart." /> : null}
              <Button title={`Add to cart for ${formatInr(product.price * qty)}`} onPress={add} />
              {added ? <Button title="Go to cart" variant="secondary" onPress={() => router.dismissTo('/parent/cart')} /> : null}
            </>
          ) : (
            <Banner tone="error" message="This item is not available right now." />
          )}
        </View>
      </View>
      <EmergencyNotice compact />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { width: '100%', height: 260, borderRadius: radius.lg },
  heroWide: { height: 480, borderRadius: radius.xl },
  gapSm: { gap: spacing.sm },
  wide: { flexDirection: 'row', alignItems: 'flex-start', gap: 48 },
  info: { flex: 1, paddingTop: spacing.sm },
  gap: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
});
