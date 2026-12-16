import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { radius, spacing } from '@/theme';
import { goBack } from './nav/AppHeader';
import { Brand } from './nav/Brand';
import { SuppliesArt } from './SuppliesArt';
import { AppText } from './ui/AppText';
import { CircleButton } from './ui/CircleButton';
import { Screen } from './ui/Screen';

/** Signed-out pages. On a laptop the artwork takes one half and the form the other; phones show the form alone. */
export function AuthScreen({ children, start }: { children: ReactNode; start?: boolean }) {
  const p = useTheme();
  const { wide } = useLayout();
  if (!wide) {
    return (
      <Screen scroll edges={start ? ['top', 'left', 'right', 'bottom'] : ['left', 'right', 'bottom']} width="form">
        {children}
      </Screen>
    );
  }
  return (
    <LinearGradient colors={p.gradient} style={styles.split}>
      <LinearGradient colors={p.heroGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.panel}>
        <View style={styles.brand}>
          <Brand />
        </View>
        <SuppliesArt size={400} />
        <AppText variant="title" center style={styles.caption}>
          Formula, diapers and wipes from your local shop.
        </AppText>
      </LinearGradient>
      <ScrollView style={styles.flex} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.form}>
          {start ? null : <CircleButton icon="arrow-back" label="Back" onPress={goBack} />}
          {children}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  split: { flex: 1, flexDirection: 'row', padding: spacing.lg },
  panel: { flex: 1, borderRadius: radius.xl, alignItems: 'center', justifyContent: 'center', gap: spacing.xxl, padding: spacing.xxl, overflow: 'hidden' },
  brand: { position: 'absolute', top: spacing.xl, left: spacing.xl },
  caption: { maxWidth: 400 },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingVertical: spacing.xl },
  form: { width: '100%', maxWidth: 488, alignSelf: 'center', paddingHorizontal: spacing.xl, gap: spacing.lg },
});
