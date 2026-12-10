import type { CleTheme } from '@animpartner/shared';
import { useWindowDimensions } from 'react-native';

import { useMoment } from '@/enigmes/useMoment';
import { usePrenom } from '@/reglages/usePrenom';
import { bandeauDe } from '@/theme/themes';

import { ChoixJeu } from './ChoixJeu';

type Props = {
  /** Thème imposé, pour la recette ; sinon celui de la date et de l'heure. */
  force?: CleTheme;
  maintenant?: () => Date;
};

/** Le choix de jeu dans le thème du moment. */
export function EcranAccueil({ force, maintenant }: Props) {
  const { width } = useWindowDimensions();
  const moment = useMoment(force, maintenant);
  const { prenom, charge } = usePrenom();
  if (!moment || !charge) return null;
  return (
    <ChoixJeu
      palette={moment.palette}
      bandeau={bandeauDe(moment.cle, width)}
      maintenant={moment.date}
      prenom={prenom}
    />
  );
}
