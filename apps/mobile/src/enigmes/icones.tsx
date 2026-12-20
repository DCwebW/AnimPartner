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

/** Un engrenage : ouvrir les paramètres. */
export function IconeEngrenage({ taille, couleur }: Props) {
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
      <Path
        d="M18.88 9.87 L21.46 10.38 L21.46 13.62 L18.88 14.13 L18.37 15.36 L19.84 17.54 L17.54 19.84 L15.36 18.37 L14.13 18.88 L13.62 21.46 L10.38 21.46 L9.87 18.88 L8.64 18.37 L6.46 19.84 L4.16 17.54 L5.63 15.36 L5.12 14.13 L2.54 13.62 L2.54 10.38 L5.12 9.87 L5.63 8.64 L4.16 6.46 L6.46 4.16 L8.64 5.63 L9.87 5.12 L10.38 2.54 L13.62 2.54 L14.13 5.12 L15.36 5.63 L17.54 4.16 L19.84 6.46 L18.37 8.64Z"
        strokeWidth={1.9}
      />
      <Circle cx={12} cy={12} r={3} strokeWidth={1.9} />
    </Svg>
  );
}

/** Une croix : fermer la feuille. */
export function IconeFermer({ taille, couleur }: Props) {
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
      <Path d="M6.2 6.4L17.8 17.6M17.6 6.2L6.4 17.8" strokeWidth={2.1} />
    </Svg>
  );
}

/** Une flèche vers la gauche : revenir au volet précédent. */
export function IconeFlecheRetour({ taille, couleur }: Props) {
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
      <Path d="M19 12H5M11 6l-6 6 6 6" />
    </Svg>
  );
}

/** Un chevron vers la droite : ouvrir un volet. */
export function IconeChevron({ taille, couleur }: Props) {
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
      <Path d="M9 6l6 6-6 6" strokeWidth={2.2} />
    </Svg>
  );
}

/** Un calendrier : thème automatique. */
export function IconeAutomatique({ taille, couleur }: Props) {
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
      <Rect x={3.5} y={5} width={17} height={15.5} rx={3} />
      <Path d="M3.5 10h17M8 3v4M16 3v4" />
      <Path d="M12 12.4l1.05 2.05 2.25.33-1.63 1.58.39 2.24L12 17.55l-2.06 1.05.39-2.24-1.63-1.58 2.25-.33z" />
    </Svg>
  );
}

/** Un téléphone allumé : garder l'écran allumé. */
export function IconeTelephone({ taille, couleur }: Props) {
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
      <Rect x={6.5} y={2.8} width={11} height={18.4} rx={2.6} />
      <Path d="M10.6 18h2.8" />
      <Path d="M12 7.2v1.3M9.2 10.4h1.2M13.6 10.4h1.2M12 12.3v1.3" />
    </Svg>
  );
}

/** Une corbeille : effacer mes données. */
export function IconeCorbeille({ taille, couleur }: Props) {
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
      <Path d="M4.5 6.8h15M9.5 6.6V4.4h5v2.2M6.6 7l.9 12.2c.1 1 .9 1.6 1.8 1.6h5.4c.9 0 1.7-.6 1.8-1.6L17.4 7" />
      <Path d="M10.2 10.8v6M13.8 10.8v6" />
    </Svg>
  );
}

/** Un rond avec un « i » : à propos de l'application. */
export function IconeInfo({ taille, couleur }: Props) {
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
      <Path d="M12 3.2c5 .1 8.9 3.9 8.8 8.9-.1 4.9-4 8.7-8.9 8.7-4.9 0-8.8-4-8.7-8.9.1-4.9 3.9-8.8 8.8-8.7z" />
      <Path d="M12 11v5.6" />
      <Circle cx={12} cy={7.8} r={0.9} fill={couleur} stroke="none" />
    </Svg>
  );
}
