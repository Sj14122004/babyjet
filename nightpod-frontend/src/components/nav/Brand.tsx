import { Link } from 'expo-router';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { spacing } from '@/theme';
import { AppText } from '../ui/AppText';
import { BrandMark } from './BrandMark';

interface Props {
  color?: string;
  /** On the website, the logo leads back to the home page. */
  link?: boolean;
}

export function Brand({ color, link }: Props) {
  const logo = (
    <View style={styles.row}>
      <BrandMark size={40} />
      <AppText color={color} style={styles.name}>
        BabyJet
      </AppText>
    </View>
  );
  if (!link || Platform.OS !== 'web') return logo;
  return (
    <Link href="/" asChild>
      <Pressable accessibilityLabel="BabyJet home page">{logo}</Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { fontSize: 20, lineHeight: 26, fontWeight: '600', letterSpacing: -0.3 },
});
