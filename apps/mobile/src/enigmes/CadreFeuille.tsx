import type { Palette } from '@animpartner/shared';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Papier } from './Papier';

/** Part de la hauteur occupée par la feuille relevée, sous le bandeau. */
const PART_FEUILLE = 0.85;

type Props = {
  palette: Palette;
  /** La scène du bandeau, à la largeur de l'écran. */
  bandeau: ReactNode;
  /** Le contenu de la feuille, sous le haut arrondi. */
  children: ReactNode;
  /** Ce qui se pose par-dessus l'écran entier (feuilles modales). */
  superposition?: ReactNode;
};

/** Le cadre commun des écrans du MVP : bandeau du thème, feuille relevée au papier hachuré. */
export function CadreFeuille({ palette: p, bandeau, children, superposition }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.ecran, { backgroundColor: p.fond_scene, paddingTop: insets.top }]}>
      <View style={styles.scene}>
        <View style={styles.bandeau}>{bandeau}</View>

        <View
          style={[
            styles.feuille,
            { backgroundColor: p.feuille, boxShadow: `0px -10px 30px ${p.ombre}` },
          ]}
        >
          <Papier palette={p} />
          <View style={[styles.contenu, { paddingBottom: 26 + insets.bottom }]}>{children}</View>
        </View>
      </View>
      {superposition}
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1 },
  scene: { flex: 1 },
  bandeau: { position: 'absolute', top: 0, left: 0, right: 0 },
  feuille: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: `${PART_FEUILLE * 100}%`,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 26,
    overflow: 'hidden',
  },
  contenu: {
    flex: 1,
    paddingTop: 30,
    paddingHorizontal: 20,
    gap: 12,
  },
});
