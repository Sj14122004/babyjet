import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { OrderCard } from '@/components/order/OrderCard';
import { CardList } from '@/components/ui/CardList';
import { Chip } from '@/components/ui/Chip';
import { PageColumn, Screen } from '@/components/ui/Screen';
import { EmptyState, ErrorState, LoadingView } from '@/components/ui/States';
import { useLayout } from '@/hooks/useLayout';
import { useRemote } from '@/hooks/useRemote';
import { countByStatus, STATUS_LABEL } from '@/lib/orderRules';
import * as orderService from '@/services/order.service';
import { spacing } from '@/theme';
import type { OrderStatus } from '@/types';

const STATUSES: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PREPARING', 'DISPATCHED', 'DELIVERED', 'REJECTED', 'CANCELLED'];

export default function AdminOrders() {
  const params = useLocalSearchParams<{ status?: string; n?: string }>();
  const [filter, setFilter] = useState<OrderStatus | ''>('');
  const { wide } = useLayout();
  const orders = useRemote((s) => orderService.allOrders(undefined, s), [], { pollMs: 30_000 });

  const [appliedN, setAppliedN] = useState<string>();
  if (params.n !== appliedN) {
    setAppliedN(params.n);
    if (params.status !== undefined) setFilter(params.status as OrderStatus | '');
  }

  const all = orders.data ?? [];
  const counts = countByStatus(all);
  const shown = filter ? all.filter((o) => o.status === filter) : all;

  return (
    <Screen edges={['left', 'right']} padded={false}>
      <PageColumn>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Chip label="All" count={all.length} selected={filter === ''} onPress={() => setFilter('')} />
          {STATUSES.map((s) => (
            <Chip key={s} label={STATUS_LABEL[s]} count={counts[s]} selected={filter === s} onPress={() => setFilter(s)} />
          ))}
        </ScrollView>
      </PageColumn>
      {orders.loading ? (
        <LoadingView label="Loading requests…" />
      ) : orders.error && !orders.data ? (
        <ErrorState message={orders.error} onRetry={orders.reload} />
      ) : (
        <CardList
          columns={wide ? 2 : 1}
          data={shown}
          keyOf={(o) => o._id}
          refreshing={orders.refreshing}
          onRefresh={orders.refresh}
          render={(item) => <OrderCard order={item} showCustomer onPress={() => router.push(`/admin/order/${item._id}`)} />}
          empty={<EmptyState icon="receipt-outline" title="No requests here" message="Requests with this status will appear here." />}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { gap: spacing.sm },
});
