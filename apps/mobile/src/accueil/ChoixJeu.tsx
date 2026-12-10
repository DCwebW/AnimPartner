import { formaterDateDuJour, type Palette } from '@animpartner/shared';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { CadreFeuille } from '@/enigmes/CadreFeuille';
import { Salutation } from '@/enigmes/Salutation';

import { BoutonJeu } from './BoutonJeu';
import { FondEnigmes, FondQuestions, FondVrac, LibelleJeu } from './dessins';

type Props = {
  palette: Palette;
  bandeau: ReactNode;
  maintenant: Date;
  prenom: string | null;
};

/** L'écran d'accueil : choisir un jeu. Seul Énigmes est ouvert pour l'instant. */
export function ChoixJeu({ palette, bandeau, maintenant, prenom }: Props) {
  const router = useRouter();
  return (
    <CadreFeuille palette={palette} bandeau={bandeau}>
      <View style={styles.entete}>
        <Salutation palette={palette} prenom={prenom} date={formaterDateDuJour(maintenant)} />
      </View>
      <View style={styles.boutons}>
        <BoutonJeu
          rang={0}
          fond="bleu"
          fondDessin={<FondEnigmes />}
          libelleDessin={<LibelleJeu jeu="enigmes" />}
          sousTitre="Devine qui je suis"
          accessibilite={'Énigmes, devine qui je suis'}
          onPress={() => router.push('/enigmes')}
          coins={[24, 20, 21, 26]}
          inclinaison={-0.6}
        />
        <BoutonJeu
          rang={1}
          fond="rouge"
          fondDessin={<FondQuestions />}
          libelleDessin={<LibelleJeu jeu="questions" />}
          sousTitre="Des questions toutes simples"
          accessibilite="Questions, bientôt disponible"
          coins={[21, 25, 24, 20]}
          inclinaison={0.5}
        />
        <BoutonJeu
          rang={2}
          fond="vrac"
          fondDessin={<FondVrac />}
          libelleDessin={<LibelleJeu jeu="vrac" />}
          sousTitre="Énigmes et questions mélangées"
          accessibilite="En vrac, bientôt disponible"
          coins={[22, 24, 25, 21]}
          inclinaison={-0.4}
        />
      </View>
    </CadreFeuille>
  );
}

const styles = StyleSheet.create({
  entete: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  boutons: { gap: 14, paddingTop: 14 },
});
