import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { formatDateTime } from '@/lib/format';
import { STATUS_LABEL, TRACK_STEPS } from '@/lib/orderRules';
import { spacing } from '@/theme';
import type { Order } from '@/types';
import { AppText } from '../ui/AppText';

/** Built only from the order's real statusHistory; nothing is invented. */
export function OrderTimeline({ order }: { order: Order }) {
  const p = useTheme();
  const stoppedEarly = order.status === 'REJECTED' || order.status === 'CANCELLED';
  const reached = new Map(order.statusHistory.map((h) => [h.status, h]));
  const currentIndex = TRACK_STEPS.findIndex((s) => s.status === order.status);

  const steps = TRACK_STEPS.map((s, i) => ({
    key: s.status,
    label: s.label,
    entry: reached.get(s.status),
    done: !stoppedEarly ? i <= currentIndex : reached.has(s.status),
    current: !stoppedEarly && i === currentIndex,
  }));
  const endEntry = stoppedEarly ? reached.get(order.status) : undefined;

  return (
    <View accessibilityLabel="Order timeline">
      {steps.map((s, i) => (
        <View key={s.key} style={styles.row}>
          <View style={styles.rail}>
            <Ionicons
              name={s.done ? 'checkmark-circle' : 'ellipse-outline'}
              size={24}
              color={s.done ? (s.current ? p.primary : p.success) : p.border}
            />
            {i < steps.length - 1 || endEntry ? <View style={[styles.line, { backgroundColor: s.done ? p.success : p.border }]} /> : null}
          </View>
          <View style={styles.body}>
            <AppText variant="label" muted={!s.done}>
              {s.label}
            </AppText>
            {s.entry ? (
              <AppText variant="caption" muted>
                {formatDateTime(s.entry.at)}
                {s.entry.note ? ` · ${s.entry.note}` : ''}
              </AppText>
            ) : null}
          </View>
        </View>
      ))}
      {endEntry ? (
        <View style={styles.row}>
          <View style={styles.rail}>
            <Ionicons name="close-circle" size={24} color={order.status === 'REJECTED' ? p.danger : p.textMuted} />
          </View>
          <View style={styles.body}>
            <AppText variant="label" color={order.status === 'REJECTED' ? p.danger : p.textMuted}>
              {STATUS_LABEL[order.status]}
            </AppText>
            <AppText variant="caption" muted>
              {formatDateTime(endEntry.at)}
              {endEntry.note ? ` · ${endEntry.note}` : ''}
            </AppText>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md, minHeight: 52 },
  rail: { alignItems: 'center', width: 24 },
  line: { flex: 1, width: 2, marginVertical: 2 },
  body: { flex: 1, paddingBottom: spacing.md },
});
