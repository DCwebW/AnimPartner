import type { CleTheme } from '@animpartner/shared';
import { useLocalSearchParams } from 'expo-router';

import { EcranAccueil } from '@/accueil/EcranAccueil';

const CLES: readonly string[] = [
  'beauTemps',
  'nuit',
  'hiver',
  'automne',
  'noel',
  'jourAn',
  'epiphanie',
  'chandeleur',
  'carnaval',
  'paques',
] satisfies CleTheme[];

// Route de développement : /dev/accueil?theme=nuit force le thème du choix de jeu pour la
// recette, comme /dev/theme pour l'écran d'énigme.
export default function DevAccueil() {
  const { theme } = useLocalSearchParams<{ theme?: string }>();
  const force = CLES.includes(theme ?? '') ? (theme as CleTheme) : undefined;
  return <EcranAccueil force={force} />;
}
