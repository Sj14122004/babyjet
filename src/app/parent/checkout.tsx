import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ApiError, errorMessage } from '@/api/client';
import { PriceRow } from '@/components/PriceRow';
import { AppText } from '@/components/ui/AppText';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/States';
import { Columns, Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { useAddresses } from '@/context/AddressContext';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useTheme } from '@/context/PreferencesContext';
import { formatAddress } from '@/lib/address';
import { formatInr } from '@/lib/money';
import { checkoutSchema } from '@/schemas/checkout';
import * as orderService from '@/services/order.service';
import { spacing, TOUCH } from '@/theme';
import type { Fulfillment } from '@/types';

export default function Checkout() {
  const p = useTheme();
  const { user } = useAuth();
  const cart = useCart();
  const { addresses, defaultAddress } = useAddresses();

  const [fulfillment, setFulfillment] = useState<Fulfillment>('delivery');
  const [addressId, setAddressId] = useState<string>();
  const [phone, setPhone] = useState<string>();
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Partial<Record<'deliveryAddress' | 'contactPhone' | 'notes', string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // A ref blocks a second tap in the same frame, before the disabled state renders.
  const lock = useRef(false);

  if (cart.items.length === 0 && !submitting) {
    return (
      <Screen>
        <EmptyState icon="cart-outline" title="Your cart is empty" actionLabel="Browse supplies" onAction={() => router.replace('/parent/products')} />
      </Screen>
    );
  }

  const selected = addresses.find((a) => a.id === (addressId ?? defaultAddress?.id));
  const contactPhone = phone ?? (selected?.phone || user?.phone || '');

  const submit = async () => {
    if (lock.current) return;
    const parsed = checkoutSchema.safeParse({
      fulfillment,
      deliveryAddress: selected ? formatAddress(selected) : '',
      contactPhone,
      notes,
    });
    if (!parsed.success) {
      const map: typeof errors = {};
      for (const i of parsed.error.issues) {
        const k = i.path[0] as keyof typeof errors;
        if (!map[k]) map[k] = i.message;
      }
      if (!selected) map.deliveryAddress = 'Choose or add an address';
      return setErrors(map);
    }
    setErrors({});
    lock.current = true;
    setSubmitting(true);
    setError(null);
    try {
      const order = await orderService.createOrder({
        items: cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        deliveryAddress: parsed.data.deliveryAddress,
        contactPhone: parsed.data.contactPhone,
        fulfillment: parsed.data.fulfillment,
        ...(parsed.data.notes ? { notes: parsed.data.notes } : {}),
      });
      cart.clear();
      router.replace({ pathname: '/parent/order/[id]', params: { id: order._id, placed: '1' } });
    } catch (err) {
      setError(errorMessage(err));
      // Stock or availability problems (404/409): keep the cart so the parent can adjust it.
      lock.current = false;
      setSubmitting(false);
      if (!(err instanceof ApiError)) return;
    }
  };

  return (
    <Screen scroll edges={['left', 'right', 'bottom']}>
      <Banner tone="info" message="Sending a request does not confirm your order. The shop checks stock first and then confirms or declines it." />
      {error ? <Banner tone="error" message={error} /> : null}

      <Columns
        main={
          <>
            <Card style={styles.gap}>
              <AppText variant="label">How would you like to receive it?</AppText>
              <View style={styles.chips}>
                <Chip label="Delivery" selected={fulfillment === 'delivery'} onPress={() => setFulfillment('delivery')} />
                <Chip label="Pickup" selected={fulfillment === 'pickup'} onPress={() => setFulfillment('pickup')} />
              </View>
            </Card>
            <Card style={styles.gap}>
              <AppText variant="label">{fulfillment === 'delivery' ? 'Delivery address' : 'Your address'}</AppText>
              {fulfillment === 'pickup' ? (
                <AppText variant="caption" muted>
                  The shop still needs an address on file for your request.
                </AppText>
              ) : null}
              {addresses.length === 0 ? (
                <AppText muted>You have no saved addresses yet.</AppText>
              ) : (
                addresses.map((a) => {
                  const on = a.id === selected?.id;
                  return (
                    <Pressable
                      key={a.id}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: on }}
                      accessibilityLabel={`${a.label}: ${formatAddress(a)}`}
                      onPress={() => setAddressId(a.id)}
                      style={[styles.address, { borderColor: on ? p.primary : p.border, backgroundColor: on ? p.primarySoft : p.surface }]}
                    >
                      <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={p.primary} />
                      <View style={styles.flex}>
                        <AppText variant="label">{a.label}</AppText>
                        <AppText variant="small" muted>
                          {formatAddress(a)}
                        </AppText>
                      </View>
                    </Pressable>
                  );
                })
              )}
              {errors.deliveryAddress ? (
                <AppText variant="caption" color={p.danger}>
                  {errors.deliveryAddress}
                </AppText>
              ) : null}
              <Button title="Add a new address" variant="ghost" onPress={() => router.push('/parent/addresses/edit')} />
            </Card>
            <Card style={styles.gap}>
              <TextField label="Contact phone" value={contactPhone} onChangeText={setPhone} error={errors.contactPhone} keyboardType="phone-pad" autoComplete="tel" />
              <TextField label="Notes for the shop (optional)" value={notes} onChangeText={setNotes} error={errors.notes} multiline maxLength={300} />
            </Card>
          </>
        }
        side={
          <>
            <Card style={styles.gap}>
              <AppText variant="label">Items</AppText>
              {cart.items.map((i) => (
                <View key={i.productId} style={styles.between}>
                  <AppText style={styles.flex}>
                    {i.emoji} {i.name} ×{i.quantity}
                  </AppText>
                  <AppText>{formatInr(i.price * i.quantity)}</AppText>
                </View>
              ))}
            </Card>
            <Card style={styles.gap}>
              <AppText variant="label">Payment</AppText>
              <AppText variant="small" muted>
                Online payment isn&apos;t available in the app yet.
              </AppText>
            </Card>
            <Card style={styles.gap}>
              <PriceRow label="Subtotal" value={formatInr(cart.subtotal)} />
              <PriceRow label="Estimated total" value={formatInr(cart.subtotal)} strong />
              <AppText variant="caption" muted>
                The shop confirms the final price.
              </AppText>
            </Card>
            <Button title="Send request" onPress={() => void submit()} loading={submitting} />
            {error ? <Button title="Back to cart" variant="secondary" onPress={() => router.replace('/parent/cart')} /> : null}
          </>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  between: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  flex: { flex: 1 },
  chips: { flexDirection: 'row', gap: spacing.sm },
  address: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderRadius: 16, padding: spacing.md, minHeight: TOUCH },
});
