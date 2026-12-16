import { Image, StyleSheet, type ImageSourcePropType, type ImageStyle, type StyleProp } from 'react-native';
import { useTheme } from '@/context/PreferencesContext';

interface Props {
  source: ImageSourcePropType;
  /** What the picture shows. Leave it out when the text next to it already says so. */
  alt?: string;
  contain?: boolean;
  style?: StyleProp<ImageStyle>;
}

export function Photo({ source, alt, contain, style }: Props) {
  const p = useTheme();
  // Bundled pictures bring their own pixel size. Clear it, so that only the layout decides how big they are.
  const size = StyleSheet.flatten(style)?.position === 'absolute' ? '100%' : 'auto';
  return (
    <Image
      source={source}
      accessibilityLabel={alt}
      accessible={!!alt}
      aria-hidden={!alt}
      resizeMode={contain ? 'contain' : 'cover'}
      style={[{ width: size, height: size, backgroundColor: contain ? undefined : p.surfaceAlt }, style]}
    />
  );
}
