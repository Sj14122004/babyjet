import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Columns, Screen } from '@/components/ui/Screen';
import { ErrorState, LoadingView } from '@/components/ui/States';
import { PriceRow } from '@/components/PriceRow';
import { useTheme } from '@/context/PreferencesContext';
import { useRemote } from '@/hooks/useRemote';
import { LOW_STOCK_THRESHOLD } from '@/lib/lowStock';
import { formatInr } from '@/lib/money';
import { STATUS_LABEL } from '@/lib/orderRules';
import { buildReport } from '@/lib/report';
import * as orderService from '@/services/order.service';
import * as productService from '@/services/product.service';
import { radius, spacing, statusColors } from '@/theme';
import type { OrderStatus } from '@/types';

const ORDER: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PREPARING', 'DISPATCHED', 'DELIVERED', 'REJECTED', 'CANCELLED'];

export default function Reports() {
  const p = useTheme();
  const remote = useRemote(async (s) => {
    const [orders, products] = await Promise.all([orderService.allOrders(undefined, s), productService.listAllProducts({}, s)]);
    return buildReport(orders, products);
  }, []);

  if (remote.loading) return <LoadingView label="Building report…" />;
  if (!remote.data) return <ErrorState message={remote.error ?? 'Could not load the report.'} onRetry={remote.reload} />;
  const r = remote.data;
  const max = Math.max(1, ...ORDER.map((s) => r.byStatus[s]));

  return (
    <Screen scroll edges={['left', 'right']} refreshing={remote.refreshing} onRefresh={remote.refresh}>
      <AppText variant="caption" muted>
        Worked out from every request and product the server returned just now.
      </AppText>

      <Columns
        main={
          <>
            <Card style={styles.gap}>
              <AppText variant="label">Requests by status ({r.totalOrders} total)</AppText>
              {ORDER.map((s) => {
                const c = statusColors(s, p);
                return (
                  <View key={s} style={styles.barRow} accessible accessibilityLabel={`${STATUS_LABEL[s]}: ${r.byStatus[s]}`}>
                    <AppText variant="small" style={styles.barLabel}>
                      {STATUS_LABEL[s]}
                    </AppText>
                    <View style={[styles.track, { backgroundColor: p.surfaceAlt }]}>
                      <View style={[styles.fill, { width: `${(r.byStatus[s] / max) * 100}%`, backgroundColor: c.fg }]} />
                    </View>
                    <AppText variant="label" style={styles.barValue}>
                      {r.byStatus[s]}
                    </AppText>
                  </View>
                );
              })}
            </Card>
            <Card style={styles.gap}>
              <AppText variant="label">Most delivered products</AppText>
              {r.topProducts.length === 0 ? (
                <AppText muted>No delivered requests yet.</AppText>
              ) : (
                r.topProducts.map((t) => (
                  <PriceRow key={t.name} label={`${t.emoji} ${t.name}`.trim()} value={`${t.units} units`} />
                ))
              )}
            </Card>
          </>
        }
        side={
          <>
            <Card style={styles.gap}>
              <AppText variant="label">Sales (delivered requests)</AppText>
              <PriceRow label="Delivered requests" value={String(r.deliveredCount)} />
              <PriceRow label="Value delivered" value={formatInr(r.deliveredValue)} strong />
              <PriceRow label="Average per request" value={formatInr(r.averageDeliveredValue)} />
            </Card>
            <Card style={styles.gap}>
              <AppText variant="label">Low stock ({LOW_STOCK_THRESHOLD} or fewer)</AppText>
              {r.lowStock.length === 0 ? (
                <AppText muted>Every enabled product is well stocked.</AppText>
              ) : (
                r.lowStock.map((x) => <PriceRow key={x._id} label={`${x.imageEmoji} ${x.name}`} value={`${x.stockQuantity} left`} />)
              )}
            </Card>
          </>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  barLabel: { width: 130 },
  track: { flex: 1, height: 10, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: 10, borderRadius: radius.pill },
  barValue: { width: 28, textAlign: 'right' },
});
