import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';
import { showAlert } from '@/lib/alert';
import { AppText } from '@/components/ui/AppText';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/PreferencesContext';
import { spacing } from '@/theme';

/**
 * The existing backend has no delivery-staff role, no assignment and no pickup/delivery
 * endpoints, so there is no real data for this area to show. See docs/BACKEND_GAPS.md for the
 * exact endpoints needed. Nothing here pretends to work.
 */
export default function DeliveryHome() {
  const p = useTheme();
  const { logout } = useAuth();
  return (
    <Screen scroll width="narrow" edges={['left', 'right', 'bottom']}>
      <Card style={styles.card}>
        <Ionicons name="bicycle-outline" size={44} color={p.primary} />
        <AppText variant="heading" center>
          Delivery tools aren&apos;t available yet
        </AppText>
        <AppText muted center>
          Assigned deliveries, pickup confirmation, delivery updates and failed-delivery reports need support from the NightPod server, which is not in place yet.
        </AppText>
      </Card>
      <Banner tone="info" message="Until then, shop staff update delivery progress from the shop app." />
      <Button
        title="Sign out"
        variant="secondary"
        onPress={() => showAlert('Sign out?', undefined, [{ text: 'Cancel', style: 'cancel' }, { text: 'Sign out', style: 'destructive', onPress: () => void logout() }])}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { alignItems: 'center', gap: spacing.md } });
