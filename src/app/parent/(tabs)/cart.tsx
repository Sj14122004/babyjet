import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { PriceRow } from '@/components/PriceRow';
import { AppText } from '@/components/ui/AppText';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { Columns, Screen } from '@/components/ui/Screen';
import { EmptyState } from '@/components/ui/States';
import { useAddresses } from '@/context/AddressContext';
import { useCart } from '@/context/CartContext';
import { useTheme } from '@/context/PreferencesContext';
import { formatAddress } from '@/lib/address';
import { maxQuantityFor } from '@/lib/cart';
import { formatInr } from '@/lib/money';
import { radius, spacing } from '@/theme';

export default function Cart() {
  const p = useTheme();
  const cart = useCart();
  const { defaultAddress } = useAddresses();

  if (cart.items.length === 0) {
    return (
      <Screen edges={['left', 'right']}>
        <EmptyState icon="cart-outline" title="Your cart is empty" message="Add the supplies you need and send a request." actionLabel="Browse supplies" onAction={() => router.push('/parent/products')} />
      </Screen>
    );
  }

  const items = cart.items.map((item) => (
    <Card key={item.productId} style={styles.item}>
      <View style={[styles.picture, { backgroundColor: p.surfaceAlt }]}>
        <AppText style={styles.emoji}>{item.emoji}</AppText>
      </View>
      <View style={styles.body}>
        <View style={styles.between}>
          <View style={styles.flex}>
            <AppText variant="label" numberOfLines={2}>
              {item.name}
            </AppText>
            <AppText variant="caption" muted>
              {formatInr(item.price)} each
            </AppText>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${item.name}`} onPress={() => cart.remove(item.productId)} hitSlop={12} style={styles.remove}>
            <Ionicons name="trash-outline" size={19} color={p.text} />
          </Pressable>
        </View>
        <View style={[styles.between, styles.bottom]}>
          <QuantityStepper value={item.quantity} max={maxQuantityFor(item.stock)} onChange={(q) => cart.setQuantity(item.productId, q)} label={item.name} />
          <AppText variant="heading">{formatInr(item.price * item.quantity)}</AppText>
        </View>
      </View>
    </Card>
  ));

  return (
    <Screen scroll edges={['left', 'right']}>
      <View style={styles.between}>
        <View style={styles.flex}>
          <AppText variant="caption" muted>
            Delivery address
          </AppText>
          <AppText variant="label" numberOfLines={2}>
            {defaultAddress ? `${defaultAddress.label}: ${formatAddress(defaultAddress)}` : 'None saved yet'}
          </AppText>
        </View>
        <Button title={defaultAddress ? 'Change address' : 'Add address'} variant="secondary" onPress={() => router.push('/parent/addresses')} style={styles.change} />
      </View>
      <Columns
        main={<View style={styles.list}>{items}</View>}
        side={
          <>
            <Card style={styles.summary}>
              <PriceRow label="Subtotal" value={formatInr(cart.subtotal)} />
              <PriceRow label="Estimated total" value={formatInr(cart.subtotal)} strong />
            </Card>
            <Banner tone="info" message="This is an estimate. The shop confirms stock and the final price before your request is accepted." />
            <Button title="Continue" onPress={() => router.push('/parent/checkout')} />
          </>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  item: { flexDirection: 'row', gap: spacing.md, padding: 10, paddingRight: 14 },
  picture: { width: 96, minHeight: 96, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 46, lineHeight: 58 },
  body: { flex: 1, justifyContent: 'space-between', gap: spacing.sm, paddingVertical: 2 },
  between: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  bottom: { alignItems: 'center' },
  flex: { flex: 1, gap: 2 },
  remove: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  change: { minHeight: 44, paddingHorizontal: 18 },
  summary: { gap: spacing.sm },
});
