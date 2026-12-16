import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { showAlert } from '@/lib/alert';
import { AppText } from '@/components/ui/AppText';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CardList } from '@/components/ui/CardList';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, ErrorState, LoadingView } from '@/components/ui/States';
import { usePreferences } from '@/context/PreferencesContext';
import { useRemote } from '@/hooks/useRemote';
import { formatDateTime, shortId } from '@/lib/format';
import { STATUS_LABEL } from '@/lib/orderRules';
import { requestAlertPermission } from '@/notifications';
import * as orderService from '@/services/order.service';
import { spacing } from '@/theme';
import type { OrderStatus } from '@/types';

interface Update {
  key: string;
  orderId: string;
  status: OrderStatus;
  note?: string;
  at: string;
}

export default function Notifications() {
  const { alertsEnabled, setAlertsEnabled } = usePreferences();
  const [busy, setBusy] = useState(false);
  const orders = useRemote((s) => orderService.myOrders(s), [], { pollMs: 30_000 });

  // The activity feed is built from the real status history of your requests.
  const updates: Update[] = (orders.data ?? [])
    .flatMap((o) => o.statusHistory.map((h, i) => ({ key: `${o._id}-${i}`, orderId: o._id, status: h.status, note: h.note, at: h.at })))
    .sort((a, b) => b.at.localeCompare(a.at));

  const enable = async () => {
    setBusy(true);
    const granted = await requestAlertPermission();
    setBusy(false);
    if (granted) setAlertsEnabled(true);
    else showAlert('Notifications are turned off', 'Allow notifications for NightPod in your phone settings to get order alerts.');
  };

  return (
    <Screen edges={['left', 'right', 'bottom']} padded={false}>
      {orders.loading ? (
        <LoadingView label="Loading updates…" />
      ) : orders.error && !orders.data ? (
        <ErrorState message={orders.error} onRetry={orders.reload} />
      ) : (
        <CardList
          width="narrow"
          data={updates}
          keyOf={(u) => u.key}
          refreshing={orders.refreshing}
          onRefresh={orders.refresh}
          header={
            alertsEnabled ? (
              <Banner tone="success" message="Order alerts are on. You will be notified while the app is open." />
            ) : (
              <Card style={styles.gap}>
                <AppText variant="label">Get order alerts</AppText>
                <AppText variant="small" muted>
                  Turn on alerts to be notified when the shop updates your request.
                </AppText>
                <Button title="Turn on alerts" onPress={() => void enable()} loading={busy} />
              </Card>
            )
          }
          render={(item) => (
            <Pressable accessibilityRole="button" onPress={() => router.push(`/parent/order/${item.orderId}`)}>
              <Card style={styles.item}>
                <View style={styles.flex}>
                  <AppText variant="label">
                    Request #{shortId(item.orderId)}: {STATUS_LABEL[item.status]}
                  </AppText>
                  {item.note ? <AppText variant="small" muted>{item.note}</AppText> : null}
                </View>
                <AppText variant="caption" muted>
                  {formatDateTime(item.at)}
                </AppText>
              </Card>
            </Pressable>
          )}
          empty={<EmptyState icon="notifications-outline" title="No updates yet" message="Updates about your requests will show up here." />}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
});
