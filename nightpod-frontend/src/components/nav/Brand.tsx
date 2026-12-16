import { StyleSheet, View } from 'react-native';
import { spacing } from '@/theme';
import { AppText } from '../ui/AppText';
import { BrandMark } from './BrandMark';

export function Brand() {
  return (
    <View style={styles.row}>
      <BrandMark size={40} />
      <AppText style={styles.name}>BabyJet</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { fontSize: 20, lineHeight: 26, fontWeight: '600', letterSpacing: -0.3 },
});
