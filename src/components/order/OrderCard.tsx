import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { formatDateTime, pluralize, shortId } from '@/lib/format';
import { formatInr } from '@/lib/money';
import { spacing } from '@/theme';
import type { Order } from '@/types';
import { AppText } from '../ui/AppText';
import { Card } from '../ui/Card';
import { StatusBadge } from './StatusBadge';

export function OrderCard({ order, onPress, showCustomer }: { order: Order; onPress: () => void; showCustomer?: boolean }) {
  const p = useTheme();
  const customer = typeof order.user === 'object' ? order.user : null;
  const units = order.items.reduce((n, i) => n + i.quantity, 0);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Request ${shortId(order._id)}, ${order.status}, ${formatInr(order.totalAmount)}`}
      onPress={onPress}
    >
      <Card style={styles.card}>
        <View style={styles.top}>
          <AppText variant="label">#{shortId(order._id)}</AppText>
          <StatusBadge status={order.status} />
        </View>
        <AppText variant="small" muted numberOfLines={1}>
          {order.items.map((i) => `${i.imageEmoji ?? ''} ${i.name} ×${i.quantity}`).join('  ·  ')}
        </AppText>
        {showCustomer && customer ? (
          <AppText variant="small">
            {customer.name} · {order.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'}
          </AppText>
        ) : null}
        <View style={styles.bottom}>
          <AppText variant="caption" muted>
            {formatDateTime(order.createdAt)} · {pluralize(units, 'item')}
          </AppText>
          <View style={styles.total}>
            <AppText variant="label">{formatInr(order.totalAmount)}</AppText>
            <Ionicons name="chevron-forward" size={18} color={p.textMuted} />
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  total: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
