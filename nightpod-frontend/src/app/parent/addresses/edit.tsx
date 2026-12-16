import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { ADDRESS_LABELS } from '@/constants';
import { useAddresses } from '@/context/AddressContext';
import { useZodForm } from '@/hooks/useZodForm';
import { addressSchema } from '@/schemas/address';
import { spacing } from '@/theme';

export default function EditAddress() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { addresses, save } = useAddresses();
  const existing = addresses.find((a) => a.id === id);
  const form = useZodForm(addressSchema, {
    label: existing?.label ?? 'Home',
    line1: existing?.line1 ?? '',
    landmark: existing?.landmark ?? '',
    city: existing?.city ?? '',
    pincode: existing?.pincode ?? '',
    phone: existing?.phone ?? '',
  });
  const [makeDefault, setMakeDefault] = useState(existing?.isDefault ?? addresses.length === 0);

  const submit = () => {
    const data = form.validate();
    if (!data) return;
    save({ ...data, ...(existing ? { id: existing.id } : {}), makeDefault });
    router.back();
  };

  return (
    <Screen scroll width="narrow" edges={['left', 'right', 'bottom']}>
      <View style={styles.gap}>
        <AppText variant="label">Label</AppText>
        <View style={styles.chips}>
          {ADDRESS_LABELS.map((l) => (
            <Chip key={l} label={l} selected={form.values.label === l} onPress={() => form.setValue('label', l)} />
          ))}
        </View>
        <TextField label="House number and street" value={form.values.line1} onChangeText={(v) => form.setValue('line1', v)} error={form.errors.line1} autoComplete="street-address" />
        <TextField label="Landmark (optional)" value={form.values.landmark} onChangeText={(v) => form.setValue('landmark', v)} error={form.errors.landmark} />
        <TextField label="City" value={form.values.city} onChangeText={(v) => form.setValue('city', v)} error={form.errors.city} autoCapitalize="words" />
        <TextField label="PIN code" value={form.values.pincode} onChangeText={(v) => form.setValue('pincode', v)} error={form.errors.pincode} keyboardType="number-pad" maxLength={6} autoComplete="postal-code" />
        <TextField label="Phone for this address (optional)" value={form.values.phone} onChangeText={(v) => form.setValue('phone', v)} error={form.errors.phone} keyboardType="phone-pad" />
        <Chip label={makeDefault ? '✓ Default address' : 'Make this my default address'} selected={makeDefault} onPress={() => setMakeDefault((d) => !d)} />
      </View>
      <Button title={existing ? 'Save changes' : 'Save address'} onPress={submit} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  chips: { flexDirection: 'row', gap: spacing.sm },
});
