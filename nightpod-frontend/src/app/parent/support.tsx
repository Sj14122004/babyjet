import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';
import { EmergencyNotice } from '@/components/EmergencyNotice';
import { AppText } from '@/components/ui/AppText';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { SHOP_PHONE, SUPPORT_PHONE } from '@/config';
import { useTheme } from '@/context/PreferencesContext';
import { callNumber } from '@/lib/call';
import { isDialable } from '@/lib/phone';
import { spacing } from '@/theme';

export default function Support() {
  const p = useTheme();
  const hasShop = isDialable(SHOP_PHONE);
  const hasSupport = isDialable(SUPPORT_PHONE);
  return (
    <Screen scroll width="narrow" edges={['left', 'right', 'bottom']}>
      <EmergencyNotice />
      <Card style={styles.gap}>
        <AppText variant="heading">Need help with a request?</AppText>
        <AppText muted>You can call the shop about a request, or call NightPod support for help with the app.</AppText>
        {hasShop ? <Button title="Call shop" onPress={() => void callNumber(SHOP_PHONE)} icon={<Ionicons name="call" size={18} color={p.onInk} />} /> : null}
        {hasSupport ? <Button title="Call support" variant="secondary" onPress={() => void callNumber(SUPPORT_PHONE)} icon={<Ionicons name="headset-outline" size={18} color={p.text} />} /> : null}
        {!hasShop && !hasSupport ? <Banner tone="info" message="Contact numbers have not been set up for this app yet." /> : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({ gap: { gap: spacing.md } });
