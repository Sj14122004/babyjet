import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { OrderCard } from '@/components/order/OrderCard';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ErrorState, LoadingView } from '@/components/ui/States';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { useRemote } from '@/hooks/useRemote';
import { countByStatus } from '@/lib/orderRules';
import * as orderService from '@/services/order.service';
import { spacing } from '@/theme';
import type { OrderStatus } from '@/types';

export default function Dashboard() {
  const p = useTheme();
  const { wide } = useLayout();
  const orders = useRemote((s) => orderService.allOrders(undefined, s), [], { pollMs: 30_000 });

  if (orders.loading) return <LoadingView label="Loading dashboard…" />;
  if (!orders.data) return <ErrorState message={orders.error ?? 'Could not load requests.'} onRetry={orders.reload} />;

  const counts = countByStatus(orders.data);
  const tiles: { label: string; value: number; status?: OrderStatus; accent?: string }[] = [
    { label: 'Total requests', value: orders.data.length },
    { label: 'Pending', value: counts.PENDING, status: 'PENDING', accent: p.warning },
    { label: 'Confirmed', value: counts.CONFIRMED, status: 'CONFIRMED' },
    { label: 'Preparing', value: counts.PREPARING, status: 'PREPARING' },
    { label: 'Dispatched', value: counts.DISPATCHED, status: 'DISPATCHED' },
    { label: 'Completed', value: counts.DELIVERED, status: 'DELIVERED', accent: p.success },
  ];
  const pending = orders.data.filter((o) => o.status === 'PENDING').slice(0, 5);

  return (
    <Screen scroll edges={['left', 'right']} refreshing={orders.refreshing} onRefresh={orders.refresh}>
      <View style={styles.grid}>
        {tiles.map((t) => (
          <Pressable
            key={t.label}
            accessibilityRole="button"
            accessibilityLabel={`${t.label}: ${t.value}`}
            style={[styles.tile, { width: wide ? '31%' : '47%' }]}
            onPress={() => router.push({ pathname: '/admin/orders', params: { status: t.status ?? '', n: String(Date.now()) } })}
          >
            <Card tone={t.status === 'PENDING' && t.value > 0 ? 'alt' : 'default'} style={styles.tileCard}>
              <AppText variant="display" color={t.accent ?? p.text}>
                {t.value}
              </AppText>
              <AppText variant="small" muted>
                {t.label}
              </AppText>
            </Card>
          </Pressable>
        ))}
      </View>

      <SectionHeader title="Waiting for confirmation" actionLabel={counts.PENDING > 5 ? 'See all' : undefined} onAction={() => router.push({ pathname: '/admin/orders', params: { status: 'PENDING', n: String(Date.now()) } })} />
      {pending.length === 0 ? (
        <AppText muted>No requests are waiting. New requests appear here.</AppText>
      ) : (
        pending.map((o) => <OrderCard key={o._id} order={o} showCustomer onPress={() => router.push(`/admin/order/${o._id}`)} />)
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: { flexGrow: 1 },
  tileCard: { gap: 2 },
});
