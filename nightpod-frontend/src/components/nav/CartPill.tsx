import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { useCart } from '@/context/CartContext';
import { useTheme } from '@/context/PreferencesContext';
import { radius } from '@/theme';
import { AppText } from '../ui/AppText';

export function CartPill() {
  const p = useTheme();
  const { count } = useCart();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Cart, ${count}`} onPress={() => router.navigate('/parent/cart')} style={[styles.pill, { backgroundColor: p.surface }]}>
      <Ionicons name="bag-handle-outline" size={20} color={p.text} />
      <AppText variant="label" style={{ fontWeight: '600' }}>
        {String(count).padStart(2, '0')}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: { height: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: radius.pill },
});
