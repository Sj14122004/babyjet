import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { BrandMark } from './nav/BrandMark';
import { AppText } from './ui/AppText';

/** A bottle with the BabyJet mark and the other supplies around it. Decorative only. */
export function SuppliesArt({ size }: { size: number }) {
  const p = useTheme();
  const items = [
    { emoji: '🧸', x: 0.02, y: 0.12, s: 0.27, r: '-10deg' },
    { emoji: '🧻', x: 0.0, y: 0.6, s: 0.25, r: '8deg' },
    { emoji: '🥣', x: 0.71, y: 0.65, s: 0.27, r: '-6deg' },
  ];
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ width: size, height: size }}>
      <View style={[styles.center, { left: size * 0.17, top: size * 0.17, width: size * 0.66, height: size * 0.66, borderRadius: size, backgroundColor: p.surface }]}>
        <AppText style={{ fontSize: size * 0.36, lineHeight: size * 0.46 }}>🍼</AppText>
      </View>
      {items.map((i) => (
        <View
          key={i.emoji}
          style={[
            styles.center,
            { left: size * i.x, top: size * i.y, width: size * i.s, height: size * i.s, borderRadius: size * 0.08, borderWidth: size * 0.014 },
            { backgroundColor: p.surface, borderColor: p.heroGradient[1], transform: [{ rotate: i.r }] },
          ]}
        >
          <AppText style={{ fontSize: size * i.s * 0.52, lineHeight: size * i.s * 0.68 }}>{i.emoji}</AppText>
        </View>
      ))}
      <View style={[styles.center, { left: size * 0.7, top: size * 0.06, width: size * 0.25, height: size * 0.25 }]}>
        <BrandMark size={size * 0.25} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ center: { position: 'absolute', alignItems: 'center', justifyContent: 'center' } });
