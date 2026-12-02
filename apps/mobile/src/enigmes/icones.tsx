import Svg, { Circle, Path, Rect } from 'react-native-svg';

// Pictogrammes des boutons, repris des maquettes du MVP. Décoratifs : le libellé du
// bouton porte le sens.

type Props = { taille: number; couleur: string };

/** Deux flèches en cercle : retourner l'étiquette. */
export function IconeRetourner({ taille, couleur }: Props) {
  return (
    <Svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke={couleur}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Path d="M4.5 11.5a7.5 7.5 0 0 1 13-4.6l2 2" />
      <Path d="M19.5 4.5v4.4h-4.4" />
      <Path d="M19.5 12.5a7.5 7.5 0 0 1-13 4.6l-2-2" />
      <Path d="M4.5 19.5v-4.4h4.4" />
    </Svg>
  );
}

/** Un dé : tirer une autre énigme. */
export function IconeDe({ taille, couleur }: Props) {
  return (
    <Svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke={couleur}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Rect x={4} y={4} width={16} height={16} rx={4.5} />
      <Circle cx={9} cy={9} r={1.3} fill={couleur} stroke="none" />
      <Circle cx={15} cy={9} r={1.3} fill={couleur} stroke="none" />
      <Circle cx={9} cy={15} r={1.3} fill={couleur} stroke="none" />
      <Circle cx={15} cy={15} r={1.3} fill={couleur} stroke="none" />
    </Svg>
  );
}

/** Un entonnoir : filtrer les énigmes. */
export function IconeEntonnoir({ taille, couleur }: Props) {
  return (
    <Svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke={couleur}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Path d="M3.8 5.1Q12 4.7 20.2 5.2L14 12.4V18.3L10 20.2V12.4Z" />
    </Svg>
  );
}

/** Une coche : valider. */
export function IconeCoche({ taille, couleur }: Props) {
  return (
    <Svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke={couleur}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Path d="M5 12.5l4.2 4.2L19 7" />
    </Svg>
  );
}
