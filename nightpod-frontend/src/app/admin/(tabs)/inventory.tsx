import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { showAlert } from '@/lib/alert';
import { errorMessage } from '@/api/client';
import { ProductCard } from '@/components/ProductCard';
import { AppText } from '@/components/ui/AppText';
import { Toggle } from '@/components/ui/Toggle';
import { Button } from '@/components/ui/Button';
import { CardList } from '@/components/ui/CardList';
import { Chip } from '@/components/ui/Chip';
import { PageColumn, Screen } from '@/components/ui/Screen';
import { EmptyState, ErrorState, LoadingView } from '@/components/ui/States';
import { SearchBar } from '@/components/ui/SearchBar';
import { CATEGORY_OPTIONS } from '@/constants';
import { CATEGORY_PHOTOS } from '@/constants/photos';
import { useDebounced } from '@/hooks/useDebounced';
import { useLayout } from '@/hooks/useLayout';
import { useRemote } from '@/hooks/useRemote';
import { isLowStock } from '@/lib/lowStock';
import * as productService from '@/services/product.service';
import { spacing } from '@/theme';
import type { Category } from '@/types';

type View_ = 'all' | 'active' | 'disabled' | 'low';
const VIEWS: { value: View_; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Enabled' },
  { value: 'disabled', label: 'Disabled' },
  { value: 'low', label: 'Low stock' },
];

export default function Inventory() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category | ''>('');
  const [view, setView] = useState<View_>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const debounced = useDebounced(search);
  const { wide } = useLayout();
  const products = useRemote((s) => productService.listAllProducts({ search: debounced, category }, s), [debounced, category]);

  const shown = (products.data ?? []).filter((x) =>
    view === 'all' ? true : view === 'active' ? x.isActive : view === 'disabled' ? !x.isActive : isLowStock(x),
  );

  const toggle = async (id: string, isActive: boolean) => {
    if (busyId) return;
    setBusyId(id);
    try {
      await productService.updateProduct(id, { isActive });
      products.refresh();
    } catch (err) {
      showAlert('Could not update product', errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Screen edges={['left', 'right']} padded={false}>
      <PageColumn>
        <View style={wide ? styles.tools : styles.stack}>
          <View style={wide && styles.flex}>
            <SearchBar label="Search products" placeholder="Search products" value={search} onChangeText={setSearch} />
          </View>
          <Button title="Add product" onPress={() => router.push('/admin/product/edit')} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CATEGORY_OPTIONS.map((c) => (
            <Chip key={c.label} label={c.label} photo={CATEGORY_PHOTOS[c.value]} selected={category === c.value} onPress={() => setCategory(c.value)} />
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {VIEWS.map((v) => (
            <Chip key={v.value} label={v.label} selected={view === v.value} onPress={() => setView(v.value)} />
          ))}
        </ScrollView>
      </PageColumn>
      {products.loading ? (
        <LoadingView label="Loading products…" />
      ) : products.error && !products.data ? (
        <ErrorState message={products.error} onRetry={products.reload} />
      ) : (
        <CardList
          columns={wide ? 2 : 1}
          data={shown}
          keyOf={(x) => x._id}
          refreshing={products.refreshing}
          onRefresh={products.refresh}
          render={(item) => (
            <ProductCard
              product={item}
              onPress={() => router.push({ pathname: '/admin/product/edit', params: { id: item._id } })}
              footer={
                <View style={styles.toggle}>
                  <AppText variant="caption" muted>
                    {item.stockQuantity} in stock · {item.isActive ? 'Enabled' : 'Disabled'}
                  </AppText>
                  <Toggle
                    value={item.isActive}
                    disabled={busyId === item._id}
                    onValueChange={(v) => void toggle(item._id, v)}
                    accessibilityLabel={`${item.name} enabled`}
                  />
                </View>
              }
            />
          )}
          empty={<EmptyState icon="cube-outline" title="No products found" message="Try a different search or filter, or add a product." />}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  tools: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  chips: { gap: spacing.sm },
  toggle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2, paddingLeft: 6 },
});
