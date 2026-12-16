import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { errorMessage } from '@/api/client';
import { ImageField } from '@/components/cms/ImageField';
import { AppText } from '@/components/ui/AppText';
import { Toggle } from '@/components/ui/Toggle';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Screen } from '@/components/ui/Screen';
import { ErrorState, LoadingView } from '@/components/ui/States';
import { TextField } from '@/components/ui/TextField';
import { CATEGORY_OPTIONS } from '@/constants';
import { useTheme } from '@/context/PreferencesContext';
import { useRemote } from '@/hooks/useRemote';
import { useZodForm } from '@/hooks/useZodForm';
import { showAlert } from '@/lib/alert';
import { productFormSchema, toProductPayload } from '@/schemas/product';
import * as productService from '@/services/product.service';
import { spacing, TOUCH } from '@/theme';
import type { Product } from '@/types';

export default function EditProduct() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const remote = useRemote((s) => productService.getProduct(String(id), s), [id], { enabled: !!id });

  if (id && remote.loading) return <LoadingView label="Loading product…" />;
  if (id && !remote.data) return <ErrorState message={remote.error ?? 'Product not found.'} onRetry={remote.reload} />;
  return <ProductForm existing={remote.data} />;
}

function ProductForm({ existing }: { existing?: Product }) {
  const p = useTheme();
  const form = useZodForm(productFormSchema, {
    name: existing?.name ?? '',
    description: existing?.description ?? '',
    category: existing?.category ?? 'formula',
    price: existing ? String(existing.price) : '',
    stockQuantity: existing ? String(existing.stockQuantity) : '',
    image: existing?.image ?? '',
    ageSuitability: existing?.ageSuitability ?? '',
    warnings: existing?.warnings ?? '',
    expiryDate: existing?.expiryDate ? existing.expiryDate.slice(0, 10) : '',
  });
  const [isActive, setIsActive] = useState(existing?.isActive ?? true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (busy) return;
    const data = form.validate();
    if (!data) return;
    setBusy(true);
    setError(null);
    try {
      const payload = toProductPayload(data);
      if (existing) await productService.updateProduct(existing._id, { ...payload, isActive });
      else await productService.createProduct(payload);
      router.back();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  const remove = () =>
    existing &&
    showAlert(`Delete ${existing.name}?`, 'It is removed from the shop for good. To hide it for a while, turn off Enabled instead.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setBusy(true);
          productService
            .deleteProduct(existing._id)
            .then(() => router.back())
            .catch((err: unknown) => {
              setError(errorMessage(err));
              setBusy(false);
            });
        },
      },
    ]);

  const v = form.values;
  return (
    <Screen scroll width="narrow" edges={['left', 'right', 'bottom']}>
      {error ? <Banner tone="error" message={error} /> : null}
      <View style={styles.gap}>
        <ImageField label="Photo" value={v.image} onChange={(url) => form.setValue('image', url)} hint="A square photo of the pack works best. Without one, a picture of the category is shown." />
        <TextField label="Name" value={v.name} onChangeText={(t) => form.setValue('name', t)} error={form.errors.name} />
        <TextField label="Description" value={v.description} onChangeText={(t) => form.setValue('description', t)} error={form.errors.description} multiline />
        <View style={styles.gapSm}>
          <AppText variant="label">Category</AppText>
          <View style={styles.chips}>
            {CATEGORY_OPTIONS.filter((c) => c.value !== '').map((c) => (
              <Chip key={c.value} label={c.label} selected={v.category === c.value} onPress={() => form.setValue('category', c.value)} />
            ))}
          </View>
          {form.errors.category ? <AppText variant="caption" color={p.danger}>{form.errors.category}</AppText> : null}
        </View>
        <TextField label="Price (₹)" value={v.price} onChangeText={(t) => form.setValue('price', t)} error={form.errors.price} keyboardType="decimal-pad" />
        <TextField label="Stock quantity" value={v.stockQuantity} onChangeText={(t) => form.setValue('stockQuantity', t)} error={form.errors.stockQuantity} keyboardType="number-pad" />
        <TextField label="Age suitability (optional)" value={v.ageSuitability} onChangeText={(t) => form.setValue('ageSuitability', t)} error={form.errors.ageSuitability} />
        <TextField label="Safety warning (optional)" value={v.warnings} onChangeText={(t) => form.setValue('warnings', t)} error={form.errors.warnings} multiline />
        <TextField label="Expiry date (optional)" value={v.expiryDate} onChangeText={(t) => form.setValue('expiryDate', t)} error={form.errors.expiryDate} hint="YYYY-MM-DD" autoCapitalize="none" keyboardType="numbers-and-punctuation" />
        {existing ? (
          <View style={styles.switchRow}>
            <View style={styles.flex}>
              <AppText variant="label">Enabled</AppText>
              <AppText variant="caption" muted>Disabled products are hidden from parents.</AppText>
            </View>
            <Toggle value={isActive} onValueChange={setIsActive} accessibilityLabel="Product enabled" />
          </View>
        ) : null}
      </View>
      <Button title={existing ? 'Save changes' : 'Add product'} onPress={() => void submit()} loading={busy} />
      {existing ? <Button title="Delete product" variant="danger" onPress={remove} disabled={busy} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { gap: spacing.md },
  gapSm: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: TOUCH },
  flex: { flex: 1 },
});
