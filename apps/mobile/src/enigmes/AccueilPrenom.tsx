import { themeAffiche } from '@animpartner/shared';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { useAgeGroupe } from '@/reglages/useAgeGroupe';
import { useModeTheme } from '@/reglages/useModeTheme';
import { usePrenom } from '@/reglages/usePrenom';
import { paletteDe } from '@/theme/themes';
import { useEntree } from '@/transitions/useEntree';

import { EcranAccueil } from '@/accueil/EcranAccueil';
import { FormulairePrenom } from './FormulairePrenom';

type Props = { maintenant?: () => Date };

const horloge = () => new Date();

/** Pose la question du prénom à la première ouverture, puis le choix du jeu. */
export function AccueilPrenom({ maintenant = horloge }: Props) {
  const { prenom, charge, passe, enregistrer, passer } = usePrenom();
  const { mode, charge: modeCharge } = useModeTheme();
  // Lu d'avance pour l'écran d'énigme : sinon il s'ouvrirait vide, puis surgirait d'un coup.
  useAgeGroupe();

  // Rien avant la lecture : ni question inutile, ni énigme sans prénom remplacée ensuite.
  if (!charge || !modeCharge) return null;
  const palette = paletteDe(themeAffiche(mode, maintenant()));
  if (prenom === null && !passe) {
    return (
      <FormulairePrenom
        palette={palette}
        onValider={(saisi) => void enregistrer(saisi)}
        onPlusTard={passer}
      />
    );
  }
  return (
    <Fondu fond={palette.fond_scene}>
      <EcranAccueil maintenant={maintenant} />
    </Fondu>
  );
}

/** L'accueil prend la place de la question du prénom en fondu, sur le même fond. */
function Fondu({ fond, children }: { fond: string; children: ReactNode }) {
  const style = useEntree();
  return (
    <View style={[styles.plein, { backgroundColor: fond }]}>
      <Animated.View testID="entree-accueil" style={[styles.plein, style]}>
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ plein: { flex: 1 } });
