import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { EmergencyNotice } from '@/components/EmergencyNotice';
import { OrderCard } from '@/components/order/OrderCard';
import { ProductTile } from '@/components/ProductTile';
import { SuppliesArt } from '@/components/SuppliesArt';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { CardGrid } from '@/components/ui/CardList';
import { Chip } from '@/components/ui/Chip';
import { CircleButton } from '@/components/ui/CircleButton';
import { Screen } from '@/components/ui/Screen';
import { SearchBar } from '@/components/ui/SearchBar';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ErrorState } from '@/components/ui/States';
import { CATEGORY_OPTIONS } from '@/constants';
import { useAddresses } from '@/context/AddressContext';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { useRemote } from '@/hooks/useRemote';
import { firstName, greeting } from '@/lib/format';
import { isActiveOrder } from '@/lib/orderRules';
import * as orderService from '@/services/order.service';
import * as productService from '@/services/product.service';
import { radius, spacing } from '@/theme';

export default function ParentHome() {
  const p = useTheme();
  const { user } = useAuth();
  const { defaultAddress } = useAddresses();
  const { wide, columns } = useLayout();
  const [query, setQuery] = useState('');
  const products = useRemote((s) => productService.listProducts({}, s), []);
  const orders = useRemote((s) => orderService.myOrders(s), [], { pollMs: 30_000 });

  const featured = (products.data ?? []).filter((x) => x.stockQuantity > 0).slice(0, columns === 3 ? 6 : columns * 2);
  const active = (orders.data ?? []).filter((o) => isActiveOrder(o.status)).slice(0, 2);
  const refresh = () => {
    products.refresh();
    orders.refresh();
  };
  const search = () => router.push({ pathname: '/parent/products', params: { q: query.trim(), n: String(Date.now()) } });
  const place = defaultAddress ? `${defaultAddress.label}, ${defaultAddress.city}` : 'Add delivery address';

  return (
    <Screen scroll refreshing={products.refreshing || orders.refreshing} onRefresh={refresh}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Delivery address: ${place}`} onPress={() => router.push('/parent/addresses')} style={styles.place}>
          <View style={[styles.pin, { backgroundColor: p.surface }]}>
            <Ionicons name="location-outline" size={20} color={p.text} />
          </View>
          <View style={styles.shrink}>
            <AppText variant="caption" muted>
              {greeting()}
              {user ? `, ${firstName(user.name)}` : ''}
            </AppText>
            <View style={styles.placeRow}>
              <AppText variant="label" numberOfLines={1} style={styles.placeName}>
                {place}
              </AppText>
              <Ionicons name="chevron-down" size={16} color={p.text} />
            </View>
          </View>
        </Pressable>
        {wide ? (
          <View style={styles.search}>
            <SearchBar label="Search supplies" placeholder="Search formula, diapers, wipes…" value={query} onChangeText={setQuery} onSubmitEditing={search} />
          </View>
        ) : null}
        <CircleButton icon="notifications-outline" label="Notifications" onPress={() => router.push('/parent/notifications')} />
      </View>

      {wide ? null : <SearchBar label="Search supplies" placeholder="Search formula, diapers, wipes…" value={query} onChangeText={setQuery} onSubmitEditing={search} />}

      <LinearGradient colors={p.heroGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.6 }} style={[styles.hero, wide && styles.heroWide]}>
        <View style={styles.heroCopy}>
          <AppText variant={wide ? 'display' : 'title'} style={wide && styles.heroBig}>
            Running low on something?
          </AppText>
          <AppText variant={wide ? 'body' : 'small'} muted>
            Send a request now and the shop confirms what is in stock.
          </AppText>
          <Button title="Browse supplies" onPress={() => router.push('/parent/products')} style={styles.heroButton} />
        </View>
        <SuppliesArt size={wide ? 260 : 142} />
      </LinearGradient>

      <View style={styles.block}>
        <SectionHeader title="Categories" actionLabel="View all" onAction={() => router.push('/parent/products')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.chips}>
          {CATEGORY_OPTIONS.filter((c) => c.value !== '').map((c) => (
            <Chip key={c.value} label={c.label} emoji={c.emoji} onPress={() => router.push({ pathname: '/parent/products', params: { category: c.value, n: String(Date.now()) } })} />
          ))}
        </ScrollView>
      </View>

      {active.length > 0 ? (
        <View style={styles.block}>
          <SectionHeader title="Your active requests" actionLabel="See all" onAction={() => router.push('/parent/orders')} />
          <CardGrid columns={wide && active.length > 1 ? 2 : 1}>
            {active.map((o) => (
              <OrderCard key={o._id} order={o} onPress={() => router.push(`/parent/order/${o._id}`)} />
            ))}
          </CardGrid>
        </View>
      ) : null}

      <View style={styles.block}>
        <SectionHeader title="Available now" actionLabel="View all" onAction={() => router.push('/parent/products')} />
        {products.error && !products.data ? (
          <View style={styles.errorBox}>
            <ErrorState message={products.error} onRetry={products.reload} />
          </View>
        ) : products.loading ? (
          <AppText muted>Loading supplies…</AppText>
        ) : featured.length === 0 ? (
          <AppText muted>Nothing is in stock right now. Please check again soon.</AppText>
        ) : (
          <CardGrid columns={columns}>
            {featured.map((item) => (
              <ProductTile key={item._id} product={item} />
            ))}
          </CardGrid>
        )}
      </View>

      <EmergencyNotice />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  place: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexShrink: 1 },
  pin: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  shrink: { flexShrink: 1 },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  placeName: { flexShrink: 1, fontWeight: '600' },
  search: { flex: 1, maxWidth: 520, marginLeft: 'auto' },
  hero: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.lg, padding: spacing.lg, overflow: 'hidden' },
  heroWide: { borderRadius: radius.xl, paddingHorizontal: 56, paddingVertical: 28 },
  heroCopy: { flex: 1, gap: spacing.sm, alignItems: 'flex-start' },
  heroBig: { fontSize: 44, lineHeight: 50, letterSpacing: -1 },
  heroButton: { marginTop: spacing.sm, paddingHorizontal: 18 },
  block: { gap: spacing.md },
  bleed: { marginHorizontal: -spacing.lg },
  chips: { gap: spacing.sm, paddingHorizontal: spacing.lg },
  errorBox: { minHeight: 220 },
});
