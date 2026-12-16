import { Platform, StyleSheet, Switch, View, type SwitchProps } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { TOUCH } from '@/theme';

// The browser version of Switch colours its "on" thumb separately.
const webThumb = Platform.OS === 'web' ? ({ activeThumbColor: '#FFFFFF' } as object) : null;

export function Toggle(props: Pick<SwitchProps, 'value' | 'onValueChange' | 'disabled' | 'accessibilityLabel'>) {
  const p = useTheme();
  return (
    <View style={styles.box}>
      <Switch {...props} {...webThumb} trackColor={{ true: p.primary, false: p.border }} />
    </View>
  );
}

const styles = StyleSheet.create({ box: { minHeight: TOUCH - 8, justifyContent: 'center' } });
