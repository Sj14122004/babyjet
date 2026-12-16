import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps, type TextStyle } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { font, radius, spacing } from '@/theme';

interface Props extends Omit<TextInputProps, 'style'> {
  label: string;
}

export function SearchBar({ label, ...rest }: Props) {
  const p = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.bar, { backgroundColor: p.surface, borderColor: focused ? p.primary : p.border }]}>
      <Ionicons name="search-outline" size={20} color={p.text} />
      <TextInput
        {...rest}
        accessibilityLabel={label}
        placeholderTextColor={p.textMuted}
        returnKeyType="search"
        autoCorrect={false}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, { color: p.text }, noOutline]}
      />
    </View>
  );
}

/** The field's own border shows focus, so the browser's inner outline is dropped. */
export const noOutline = { outlineStyle: 'none' } as unknown as TextStyle;

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, height: 52, paddingHorizontal: 18, borderRadius: radius.pill, borderWidth: 1 },
  input: { flex: 1, minWidth: 0, height: 50, fontSize: 15, fontFamily: font.regular },
});
