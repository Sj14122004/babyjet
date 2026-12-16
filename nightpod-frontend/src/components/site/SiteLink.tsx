import { Ionicons } from '@expo/vector-icons';
import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';
import { darkPalette, lightPalette, radius, spacing, TOUCH } from '@/theme';
import { AppText } from '../ui/AppText';

interface Props {
  /** A page such as "/contact", or a full address. Other websites open in a new tab. */
  href: string;
  label?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  current?: boolean;
}

/** A real link, so visitors can open it in a new tab and search engines can follow it. */
export function SiteLink({ href, label, children, style, onPress, current }: Props) {
  const other = /^https?:/i.test(href) ? ({ target: '_blank', rel: 'noopener noreferrer' } as const) : null;
  return (
    <Link href={href as Href} onPress={onPress} {...other} asChild>
      <Pressable accessibilityLabel={label} aria-current={current ? 'page' : undefined} style={StyleSheet.flatten(style)}>
        {children}
      </Pressable>
    </Link>
  );
}

export function TextLink({ href, children, muted, color, strong }: { href: string; children: string; muted?: boolean; color?: string; strong?: boolean }) {
  const p = useTheme();
  return (
    <SiteLink href={href} style={styles.text}>
      <AppText variant={strong ? 'label' : 'small'} color={color ?? (muted ? p.textMuted : p.primary)} style={strong && styles.underline}>
        {children}
      </AppText>
    </SiteLink>
  );
}

interface ButtonProps {
  href: string;
  title: string;
  variant?: 'primary' | 'secondary';
  icon?: keyof typeof Ionicons.glyphMap;
  /** Use fixed colours on top of a photo, which looks the same in the dark theme. */
  on?: 'light' | 'dark';
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Looks like Button, but it is a link. */
export function LinkButton({ href, title, variant = 'primary', icon, on, small, style }: ButtonProps) {
  const theme = useTheme();
  const p = on === 'light' ? lightPalette : on === 'dark' ? darkPalette : theme;
  const primary = variant === 'primary';
  const color = primary ? p.onInk : p.text;
  return (
    <SiteLink href={href} style={[styles.button, small && styles.small, { backgroundColor: primary ? p.ink : p.surface, borderColor: primary ? p.ink : p.border }, style]}>
      {icon ? <Ionicons name={icon} size={18} color={color} /> : null}
      <AppText variant="label" color={color} style={small ? undefined : styles.label}>
        {title}
      </AppText>
    </SiteLink>
  );
}

const styles = StyleSheet.create({
  text: { alignSelf: 'flex-start', paddingVertical: 5 },
  underline: { textDecorationLine: 'underline' },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, minHeight: TOUCH + 4, paddingHorizontal: spacing.xl, borderRadius: radius.pill, borderWidth: 1 },
  small: { minHeight: 42, paddingHorizontal: 18 },
  label: { fontSize: 16 },
});
