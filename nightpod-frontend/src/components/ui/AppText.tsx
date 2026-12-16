import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { font, fontSize } from '@/theme';

type Variant = 'display' | 'title' | 'heading' | 'body' | 'small' | 'caption' | 'label';

const variants: Record<Variant, TextStyle> = {
  display: { fontSize: fontSize.display, lineHeight: 38, fontWeight: '600', letterSpacing: -0.6 },
  title: { fontSize: fontSize.title, lineHeight: 30, fontWeight: '600', letterSpacing: -0.3 },
  heading: { fontSize: fontSize.heading, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: fontSize.body, lineHeight: 23 },
  small: { fontSize: fontSize.small, lineHeight: 20 },
  caption: { fontSize: fontSize.caption, lineHeight: 16 },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '500' },
};

const FAMILY: Record<string, string> = { '500': font.medium, '600': font.semibold, '700': font.bold, '800': font.bold, bold: font.bold };

interface Props extends TextProps {
  variant?: Variant;
  muted?: boolean;
  color?: string;
  center?: boolean;
}

export function AppText({ variant = 'body', muted, color, center, style, ...rest }: Props) {
  const p = useTheme();
  // Outfit's weights are separate font files, so a weight picks a family instead of asking the OS to fake it.
  const { fontWeight, ...flat } = StyleSheet.flatten([variants[variant], style]) as TextStyle;
  return (
    <Text
      {...rest}
      style={[
        { color: color ?? (muted ? p.textMuted : p.text), fontFamily: FAMILY[String(fontWeight)] ?? font.regular },
        center && { textAlign: 'center' },
        flat,
      ]}
    />
  );
}
