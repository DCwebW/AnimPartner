import type { Palette } from '@animpartner/shared';
import { StyleSheet } from 'react-native';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';

import { useIdSvg } from '@/svg/useIdSvg';

/** Hachures du papier de la feuille, comme dans les maquettes. */
export function Papier({ palette: p }: { palette: Palette }) {
  const ids = useIdSvg('papier');
  return (
    <Svg
      width="100%"
      height="100%"
      fill="none"
      style={StyleSheet.absoluteFill}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Defs>
        <Pattern id={`${ids}-h`} width={11} height={4.4} patternUnits="userSpaceOnUse">
          <Path d="M-1 2.2h13" stroke={p.hach1} strokeWidth={1.4} strokeLinecap="round" />
        </Pattern>
        <Pattern
          id={`${ids}-d`}
          width={11}
          height={4.6}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(36)"
        >
          <Path d="M-1 2.3h13" stroke={p.hach2} strokeWidth={1.3} strokeLinecap="round" />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${ids}-h)`} opacity={p.op1} />
      <Rect width="100%" height="100%" fill={`url(#${ids}-d)`} opacity={p.op2} />
    </Svg>
  );
}
