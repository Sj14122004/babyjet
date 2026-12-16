import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { OrderCard } from '@/components/order/OrderCard';
import { CardList } from '@/components/ui/CardList';
import { Chip } from '@/components/ui/Chip';
import { PageColumn, Screen } from '@/components/ui/Screen';
import { EmptyState, ErrorState, LoadingView } from '@/components/ui/States';
import { useLayout } from '@/hooks/useLayout';
import { useRemote } from '@/hooks/useRemote';
import { isActiveOrder } from '@/lib/orderRules';
import * as orderService from '@/services/order.service';
import { spacing } from '@/theme';

export default function Orders() {
  const [tab, setTab] = useState<'current' | 'previous'>('current');
  const { wide } = useLayout();
  const orders = useRemote((s) => orderService.myOrders(s), [], { pollMs: 30_000 });

  const all = orders.data ?? [];
  const current = all.filter((o) => isActiveOrder(o.status));
  const previous = all.filter((o) => !isActiveOrder(o.status));
  const shown = tab === 'current' ? current : previous;

  return (
    <Screen edges={['left', 'right']} padded={false}>
      <PageColumn style={styles.chips}>
        <Chip label="Current" count={current.length} selected={tab === 'current'} onPress={() => setTab('current')} />
        <Chip label="Previous" count={previous.length} selected={tab === 'previous'} onPress={() => setTab('previous')} />
      </PageColumn>
      {orders.loading ? (
        <LoadingView label="Loading your requests…" />
      ) : orders.error && !orders.data ? (
        <ErrorState message={orders.error} onRetry={orders.reload} />
      ) : (
        <CardList
          columns={wide ? 2 : 1}
          data={shown}
          keyOf={(o) => o._id}
          refreshing={orders.refreshing}
          onRefresh={orders.refresh}
          render={(item) => <OrderCard order={item} onPress={() => router.push(`/parent/order/${item._id}`)} />}
          empty={
            tab === 'current' ? (
              <EmptyState icon="receipt-outline" title="No active requests" message="When you send a request, you can follow it here." actionLabel="Browse supplies" onAction={() => router.push('/parent/products')} />
            ) : (
              <EmptyState icon="time-outline" title="No past requests" message="Finished, cancelled and declined requests appear here." />
            )
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: spacing.sm },
});
