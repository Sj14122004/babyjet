import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { ProductTile } from '@/components/ProductTile';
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
import * as productService from '@/services/product.service';
import { spacing } from '@/theme';
import type { Category } from '@/types';

export default function Products() {
  const { columns } = useLayout();
  const params = useLocalSearchParams<{ q?: string; category?: string; n?: string }>();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category | ''>('');
  const debounced = useDebounced(search);

  // Home passes a search or category in; `n` makes repeated identical choices still apply.
  const [appliedN, setAppliedN] = useState<string>();
  if (params.n !== appliedN) {
    setAppliedN(params.n);
    if (params.q !== undefined) setSearch(params.q);
    if (params.category !== undefined) setCategory(params.category as Category | '');
  }

  const products = useRemote((s) => productService.listProducts({ search: debounced, category }, s), [debounced, category]);

  return (
    <Screen edges={['left', 'right']} padded={false}>
      <PageColumn>
        <SearchBar label="Search supplies" placeholder="Search formula, diapers, wipes…" value={search} onChangeText={setSearch} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CATEGORY_OPTIONS.map((c) => (
            <Chip key={c.label} label={c.label} photo={CATEGORY_PHOTOS[c.value]} selected={category === c.value} onPress={() => setCategory(c.value)} />
          ))}
        </ScrollView>
      </PageColumn>
      {products.loading ? (
        <LoadingView label="Loading supplies…" />
      ) : products.error && !products.data ? (
        <ErrorState message={products.error} onRetry={products.reload} />
      ) : (
        <CardList
          columns={columns}
          data={products.data ?? []}
          keyOf={(p) => p._id}
          refreshing={products.refreshing}
          onRefresh={products.refresh}
          render={(item) => <ProductTile product={item} />}
          empty={<EmptyState icon="search-outline" title="No supplies found" message="Try a different search or category." />}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { gap: spacing.sm },
});
