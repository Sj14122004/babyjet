import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { showAlert } from '@/lib/alert';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { EmptyState } from '@/components/ui/States';
import { useAddresses } from '@/context/AddressContext';
import { useTheme } from '@/context/PreferencesContext';
import { formatAddress } from '@/lib/address';
import { spacing } from '@/theme';

export default function Addresses() {
  const p = useTheme();
  const { addresses, setDefault, remove } = useAddresses();

  const confirmDelete = (id: string, label: string) =>
    showAlert(`Delete "${label}"?`, 'This address will be removed from this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => remove(id) },
    ]);

  return (
    <Screen scroll width="narrow" edges={['left', 'right', 'bottom']}>
      <AppText variant="caption" muted>
        Addresses are saved on this device only. The one you pick is sent with your request.
      </AppText>
      {addresses.length === 0 ? (
        <View style={styles.empty}>
          <EmptyState icon="location-outline" title="No saved addresses" message="Add the address where you want supplies delivered." />
        </View>
      ) : (
        addresses.map((a) => (
          <Card key={a.id} style={styles.card}>
            <View style={styles.between}>
              <AppText variant="heading">{a.label}</AppText>
              {a.isDefault ? <Badge label="Default" bg={p.successSoft} fg={p.success} /> : null}
            </View>
            <AppText muted>{formatAddress(a)}</AppText>
            {a.phone ? <AppText variant="small" muted>Phone: {a.phone}</AppText> : null}
            <View style={styles.actions}>
              <Button title="Edit" variant="secondary" onPress={() => router.push({ pathname: '/parent/addresses/edit', params: { id: a.id } })} style={styles.flex} />
              {!a.isDefault ? <Button title="Make default" variant="secondary" onPress={() => setDefault(a.id)} style={styles.flex} /> : null}
              <Button title="Delete" variant="ghost" onPress={() => confirmDelete(a.id, a.label)} />
            </View>
          </Card>
        ))
      )}
      <Button title="Add address" onPress={() => router.push('/parent/addresses/edit')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm, alignItems: 'center' },
  flex: { flex: 1 },
  empty: { minHeight: 260 },
});
