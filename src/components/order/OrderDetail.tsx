import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { showAlert } from '@/lib/alert';
import { errorMessage } from '@/api/client';
import { SHOP_PHONE, SUPPORT_PHONE } from '@/config';
import { useRemote } from '@/hooks/useRemote';
import { useTheme } from '@/context/PreferencesContext';
import { callNumber } from '@/lib/call';
import { formatDateTime, shortId } from '@/lib/format';
import { formatInr } from '@/lib/money';
import { ADMIN_ACTIONS, canParentCancel, type AdminAction } from '@/lib/orderRules';
import { isDialable } from '@/lib/phone';
import * as orderService from '@/services/order.service';
import * as productService from '@/services/product.service';
import { spacing } from '@/theme';
import type { Order, Product } from '@/types';
import { InfoRow } from '../InfoRow';
import { NoteModal } from '../NoteModal';
import { PriceRow } from '../PriceRow';
import { AppText } from '../ui/AppText';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ErrorState, LoadingView } from '../ui/States';
import { Columns, Screen } from '../ui/Screen';
import { OrderTimeline } from './OrderTimeline';
import { StatusBadge } from './StatusBadge';

interface Props {
  orderId: string;
  role: 'parent' | 'admin';
  justPlaced?: boolean;
}

export function OrderDetail({ orderId, role, justPlaced }: Props) {
  const remote = useRemote((signal) => orderService.getOrder(orderId, signal), [orderId], { pollMs: 20_000 });

  if (remote.loading) return <LoadingView label="Loading request…" />;
  if (!remote.data) return <ErrorState message={remote.error ?? 'Could not load this request.'} onRetry={remote.reload} />;
  const order = remote.data;

  return (
    <Screen scroll edges={['left', 'right', 'bottom']} refreshing={remote.refreshing} onRefresh={remote.refresh}>
      {justPlaced ? <Banner tone="success" message="Request sent. It is not confirmed yet. The shop checks stock first, and you will see the status change here." /> : null}
      {remote.error ? <Banner tone="warning" message={`Could not refresh: ${remote.error}`} /> : null}

      <Columns
        main={
          <>
            <Card style={styles.gap}>
              <View style={styles.between}>
                <AppText variant="heading">Request #{shortId(order._id)}</AppText>
                <StatusBadge status={order.status} />
              </View>
              <AppText variant="caption" muted>
                Sent {formatDateTime(order.createdAt)}
              </AppText>
            </Card>
            {role === 'admin' && order.status === 'PENDING' ? <StockCheck order={order} /> : <Items order={order} />}
            <Card style={styles.gap}>
              <AppText variant="label">{order.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'} details</AppText>
              {typeof order.user === 'object' && role === 'admin' ? (
                <>
                  <InfoRow label="Customer" value={order.user.name} />
                  <InfoRow label="Email" value={order.user.email} />
                </>
              ) : null}
              <InfoRow label="Address" value={order.deliveryAddress} />
              <InfoRow label="Contact phone" value={order.contactPhone} />
              {order.notes ? <InfoRow label="Notes" value={order.notes} /> : null}
              {role === 'admin' ? (
                <Button title="Call customer" variant="secondary" onPress={() => void callNumber(order.contactPhone)} icon={<CallIcon />} />
              ) : null}
            </Card>
            <Card style={styles.gap}>
              <AppText variant="label">Payment</AppText>
              <AppText variant="small" muted>
                {role === 'admin'
                  ? 'The server does not track payments yet, so cash payments and refunds cannot be recorded here.'
                  : "Online payment isn't available in the app yet, and payment details aren't tracked for requests."}
              </AppText>
            </Card>
          </>
        }
        side={
          <>
            <Card>
              <AppText variant="label" style={styles.cardTitle}>
                Progress
              </AppText>
              <OrderTimeline order={order} />
            </Card>
            {role === 'parent' ? <ParentActions order={order} onChanged={remote.refresh} /> : <AdminActions order={order} onChanged={remote.refresh} />}
          </>
        }
      />
    </Screen>
  );
}

const CallIcon = () => {
  const p = useTheme();
  return <Ionicons name="call-outline" size={18} color={p.primary} />;
};

function Items({ order }: { order: Order }) {
  return (
    <Card style={styles.gap}>
      <AppText variant="label">Items</AppText>
      {order.items.map((i) => (
        <View key={`${i.product}`} style={styles.between}>
          <AppText style={styles.flex}>
            {i.imageEmoji ?? ''} {i.name} ×{i.quantity}
          </AppText>
          <AppText>{formatInr(i.unitPrice * i.quantity)}</AppText>
        </View>
      ))}
      <PriceRow label="Total" value={formatInr(order.totalAmount)} strong />
    </Card>
  );
}

/** Admin: shows live stock next to each requested line so stock can be verified before confirming. */
function StockCheck({ order }: { order: Order }) {
  const p = useTheme();
  const stock = useRemote(
    async (signal) => {
      const results = await Promise.all(order.items.map((i) => productService.getProduct(i.product, signal).catch(() => null)));
      return results as (Product | null)[];
    },
    [order._id],
  );
  return (
    <Card style={styles.gap}>
      <AppText variant="label">Items and stock check</AppText>
      {order.items.map((i, idx) => {
        const product = stock.data?.[idx];
        const short = product ? product.stockQuantity < i.quantity : false;
        return (
          <View key={i.product} style={styles.gapSm}>
            <View style={styles.between}>
              <AppText style={styles.flex}>
                {i.imageEmoji ?? ''} {i.name} ×{i.quantity}
              </AppText>
              <AppText>{formatInr(i.unitPrice * i.quantity)}</AppText>
            </View>
            <AppText variant="caption" color={stock.loading ? p.textMuted : product === null ? p.danger : short ? p.danger : p.success}>
              {stock.loading
                ? 'Checking stock…'
                : product === undefined || product === null
                  ? 'Product no longer available'
                  : short
                    ? `Not enough stock: ${product.stockQuantity} left, ${i.quantity} requested`
                    : `In stock: ${product.stockQuantity} available`}
            </AppText>
          </View>
        );
      })}
      <PriceRow label="Total" value={formatInr(order.totalAmount)} strong />
    </Card>
  );
}

function ParentActions({ order, onChanged }: { order: Order; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cancel = () =>
    showAlert('Cancel this request?', 'The shop has not confirmed it yet, so it can be cancelled now.', [
      { text: 'Keep request', style: 'cancel' },
      {
        text: 'Cancel request',
        style: 'destructive',
        onPress: async () => {
          if (busy) return;
          setBusy(true);
          setError(null);
          try {
            await orderService.cancelOrder(order._id);
            onChanged();
          } catch (err) {
            setError(errorMessage(err));
          } finally {
            setBusy(false);
          }
        },
      },
    ]);

  const active = order.status !== 'DELIVERED' && order.status !== 'REJECTED' && order.status !== 'CANCELLED';
  return (
    <View style={styles.gap}>
      {error ? <Banner tone="error" message={error} /> : null}
      {canParentCancel(order.status) ? <Button title="Cancel request" variant="danger" onPress={cancel} loading={busy} /> : null}
      {active && !canParentCancel(order.status) ? (
        <Banner tone="info" message="Only requests that are still waiting for confirmation can be cancelled in the app. To change or cancel this one, please call the shop." />
      ) : null}
      {isDialable(SHOP_PHONE) ? <Button title="Call shop" variant="secondary" onPress={() => void callNumber(SHOP_PHONE)} icon={<CallIcon />} /> : null}
      {isDialable(SUPPORT_PHONE) ? <Button title="Call support" variant="secondary" onPress={() => void callNumber(SUPPORT_PHONE)} icon={<CallIcon />} /> : null}
    </View>
  );
}

function AdminActions({ order, onChanged }: { order: Order; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<AdminAction | null>(null);
  const actions = ADMIN_ACTIONS[order.status] ?? [];

  const apply = async (action: AdminAction, note?: string) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await orderService.updateOrderStatus(order._id, action.to, note);
      setPending(null);
      onChanged();
    } catch (err) {
      setPending(null);
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const start = (action: AdminAction) => {
    if (action.askNote) return setPending(action);
    showAlert(action.label, action.to === 'CONFIRMED' ? 'This reserves the requested stock for this request.' : `Move this request to "${action.label}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Yes, continue', onPress: () => void apply(action) },
    ]);
  };

  if (actions.length === 0) return <Banner tone="info" message="This request is finished. No further actions are available." />;
  return (
    <View style={styles.gap}>
      {error ? <Banner tone="error" message={error} /> : null}
      {actions.map((a) => (
        <Button key={a.to} title={a.label} variant={a.tone === 'danger' ? 'danger' : 'primary'} onPress={() => start(a)} loading={busy && !pending} disabled={busy} />
      ))}
      <NoteModal
        visible={pending !== null}
        title={pending?.label ?? ''}
        label={pending?.to === 'REJECTED' ? 'Reason for rejecting' : 'Reason'}
        confirmLabel={pending?.label ?? 'Confirm'}
        required
        danger
        busy={busy}
        onSubmit={(note) => pending && void apply(pending, note)}
        onCancel={() => setPending(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  gapSm: { gap: 2 },
  cardTitle: { marginBottom: spacing.md },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
});
