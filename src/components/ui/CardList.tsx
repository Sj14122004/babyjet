import type { ReactElement } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useLayout } from '@/hooks/useLayout';
import { spacing } from '@/theme';
import { MAX_WIDTH, type PageWidth } from './Screen';

const GUTTER = 6;

interface Props<T> {
  data: T[];
  keyOf: (item: T) => string;
  render: (item: T) => ReactElement;
  columns?: number;
  width?: PageWidth;
  refreshing: boolean;
  onRefresh: () => void;
  header?: ReactElement;
  empty: ReactElement;
}

/** A scrolling list of cards that can split into columns without stretching the last row. */
export function CardList<T>({ data, keyOf, render, columns = 1, width = 'page', refreshing, onRefresh, header, empty }: Props<T>) {
  const { tabSpace } = useLayout();
  return (
    <FlatList
      // FlatList cannot change its column count in place.
      key={columns}
      numColumns={columns}
      data={data}
      keyExtractor={keyOf}
      contentContainerStyle={[styles.list, { maxWidth: MAX_WIDTH[width], paddingBottom: spacing.lg + tabSpace }]}
      refreshing={refreshing}
      onRefresh={onRefresh}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item }) => <View style={[styles.cell, { width: `${100 / columns}%` }]}>{render(item)}</View>}
      ListHeaderComponent={header ? <View style={styles.cell}>{header}</View> : undefined}
      ListEmptyComponent={empty}
    />
  );
}

export function CardGrid({ children, columns }: { children: ReactElement[]; columns: number }) {
  return (
    <View style={styles.grid}>
      {children.map((child) => (
        <View key={child.key} style={[styles.cell, { width: `${100 / columns}%` }]}>
          {child}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { width: '100%', alignSelf: 'center', paddingHorizontal: spacing.lg - GUTTER, flexGrow: 1 },
  cell: { padding: GUTTER },
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -GUTTER },
});
