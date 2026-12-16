import { StyleSheet, View } from 'react-native';
import { spacing } from '@/theme';
import { AppText } from './ui/AppText';

export function InfoRow({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <AppText variant="caption" muted>
        {label}
      </AppText>
      {value ? <AppText variant="body">{value}</AppText> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ row: { gap: 2, paddingVertical: spacing.xs } });
