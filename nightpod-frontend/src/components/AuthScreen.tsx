import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { PHOTOS } from '@/constants/photos';
import { useTheme } from '@/context/PreferencesContext';
import { useLayout } from '@/hooks/useLayout';
import { lightPalette, radius, spacing } from '@/theme';
import { goBack } from './nav/AppHeader';
import { Brand } from './nav/Brand';
import { AppText } from './ui/AppText';
import { CircleButton } from './ui/CircleButton';
import { Photo } from './ui/Photo';
import { Screen } from './ui/Screen';

/** Signed-out pages. On a laptop the photo takes one half and the form the other; phones show the form alone. */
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
      <View style={styles.panel}>
        <Photo source={PHOTOS.hero} style={StyleSheet.absoluteFill} />
        <Brand color={lightPalette.text} link />
        <AppText variant="title" color={lightPalette.text} style={styles.caption}>
          Formula, diapers and wipes from your local shop.
        </AppText>
      </View>
      <ScrollView style={styles.flex} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.form}>
          {start ? null : <CircleButton icon="arrow-back" label="Back" onPress={() => goBack()} />}
          {children}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  split: { flex: 1, flexDirection: 'row', padding: spacing.lg },
  panel: { flex: 1, borderRadius: radius.xl, alignItems: 'flex-start', gap: spacing.xl, padding: spacing.xxl, overflow: 'hidden' },
  caption: { maxWidth: 340, fontSize: 30, lineHeight: 37 },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingVertical: spacing.xl },
  form: { width: '100%', maxWidth: 488, alignSelf: 'center', paddingHorizontal: spacing.xl, gap: spacing.lg },
});
