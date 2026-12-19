import type { CleTheme } from '@animpartner/shared';
import { useWindowDimensions } from 'react-native';

import { toutEffacer } from '@/reglages/effacement';
import { useAgeGroupe } from '@/reglages/useAgeGroupe';
import { useEcranAllume } from '@/reglages/useEcranAllume';
import { useModeTheme } from '@/reglages/useModeTheme';
import { usePrenom } from '@/reglages/usePrenom';
import { bandeauDe } from '@/theme/themes';

import { EcranEnigme } from './EcranEnigme';
import { useMoment } from './useMoment';

type Props = {
  /** Thème imposé, pour la recette ; sinon celui de la date et de l'heure. */
  force?: CleTheme;
  /** Horloge injectable pour les tests. */
  maintenant?: () => Date;
};

/** L'écran d'énigme dans le thème du moment, recalculé au retour de l'app au premier plan. */
export function EcranDuMoment({ force, maintenant }: Props) {
  const { width } = useWindowDimensions();
  const moment = useMoment(force, maintenant);
  const { prenom, charge: prenomCharge, modifier } = usePrenom();
  const { mode, changer: changerMode } = useModeTheme();
  const { allume: ecranAllume, changer: changerEcranAllume } = useEcranAllume();
  const { age, charge: ageCharge, changer: changerAge } = useAgeGroupe();

  // Rien tant que les réglages mémorisés ne sont pas lus : pas de thème par défaut remplacé ensuite.
  if (!moment || (!force && !(prenomCharge && ageCharge))) return null;
  return (
    <EcranEnigme
      palette={moment.palette}
      bandeau={bandeauDe(moment.cle, width)}
      maintenant={moment.date}
      prenom={prenom}
      age={age}
      onChangerAge={changerAge}
      parametres={{
        prenom,
        onChangerPrenom: (saisi) => void modifier(saisi),
        mode,
        onChangerMode: changerMode,
        ecranAllume,
        onChangerEcranAllume: changerEcranAllume,
        onToutEffacer: toutEffacer,
      }}
    />
  );
}
