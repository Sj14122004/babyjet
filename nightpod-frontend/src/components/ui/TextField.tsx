import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { font, fontSize, radius, spacing, TOUCH } from '@/theme';
import { AppText } from './AppText';
import { noOutline } from './SearchBar';

interface Props extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  hint?: string;
  /** Starting height of a multi-line field. */
  lines?: number;
}

export function TextField({ label, error, hint, secureTextEntry, multiline, lines = 4, ...rest }: Props) {
  const p = useTheme();
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  const isPassword = !!secureTextEntry;
  return (
    <View style={styles.wrap}>
      <AppText variant="label">{label}</AppText>
      <View
        style={[
          styles.field,
          { backgroundColor: p.surface, borderColor: error ? p.danger : focused ? p.primary : p.border },
          multiline && styles.multiline,
        ]}
      >
        <TextInput
          {...rest}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          multiline={multiline}
          secureTextEntry={isPassword && hidden}
          accessibilityLabel={label}
          placeholderTextColor={p.textMuted}
          style={[styles.input, { color: p.text }, multiline && [styles.inputMultiline, { minHeight: lines * 24 }], noOutline]}
        />
        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden((h) => !h)}
            hitSlop={8}
            style={styles.eye}
          >
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={22} color={p.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText variant="caption" color={p.danger} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" muted>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  field: { borderWidth: 1, borderRadius: radius.md, minHeight: TOUCH + 4, flexDirection: 'row', alignItems: 'center' },
  multiline: { alignItems: 'flex-start' },
  input: { flex: 1, minWidth: 0, fontFamily: font.regular, fontSize: fontSize.body, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, minHeight: TOUCH - 4 },
  inputMultiline: { textAlignVertical: 'top' },
  eye: { paddingHorizontal: spacing.md, minHeight: TOUCH + 4, justifyContent: 'center' },
});
