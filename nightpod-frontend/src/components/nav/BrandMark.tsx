import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

/** The BabyJet mark: a feeding bottle flying like a jet. assets/logo.svg is the same drawing. */
export function BrandMark({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <Circle cx={50} cy={50} r={50} fill="#0B7683" />
      <G transform="translate(50 50) rotate(45) scale(0.76) translate(-50 -52)">
        <Path d="M38 46 L9 69 Q6 71.500 6 75 V80 L38 72 Z M62 46 L91 69 Q94 71.500 94 75 V80 L62 72 Z" fill="#9BE8EC" />
        <Path d="M40 80 L28 91 V99 L46 92 Z M60 80 L72 91 V99 L54 92 Z" fill="#9BE8EC" />
        <Path d="M50 3 C45 3 44.500 8 45 12 C45.500 17 39 18 38 25 H62 C61 18 54.500 17 55 12 C55.500 8 55 3 50 3 Z" fill="#FFFFFF" />
        <Rect x={34} y={27.5} width={32} height={8} rx={4} fill="#9BE8EC" />
        <Path d="M36 38 H64 V80 Q64 92 52 92 H48 Q36 92 36 80 Z" fill="#FFFFFF" />
        <Path d="M51 50 H64 M55 60 H64 M51 70 H64" stroke="#0B7683" strokeWidth={4} strokeLinecap="round" />
      </G>
    </Svg>
  );
}
