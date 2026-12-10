import { COULEURS_JEUX, type RangBouton } from '@animpartner/shared';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated from 'react-native-reanimated';

import { POLICES } from '@/theme/polices';

import { useApparition } from './useApparition';

const GRAPHITE = '74, 63, 54';

type Props = {
  rang: RangBouton;
  fond: 'bleu' | 'rouge' | 'vrac';
  /** Le fond dessiné et le libellé. */
  fondDessin: ReactNode;
  libelleDessin: ReactNode;
  sousTitre: string;
  accessibilite: string;
  /** Absent : le bouton est grisé et ne réagit pas. */
  onPress?: () => void;
  /** Coins irréguliers, haut gauche, haut droit, bas droit, bas gauche. */
  coins: [number, number, number, number];
  /** Légère inclinaison, en degrés. */
  inclinaison: number;
};

/** Un bouton du choix de jeu : étiquette crayonnée qui apparaît en glissant depuis la gauche. */
export function BoutonJeu({
  rang,
  fond,
  fondDessin,
  libelleDessin,
  sousTitre,
  accessibilite,
  onPress,
  coins,
  inclinaison,
}: Props) {
  const desactive = onPress === undefined;
  const styleApparition = useApparition(rang, desactive);
  const [hg, hd, bd, bg] = coins;
  return (
    <Animated.View style={styleApparition}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilite}
        accessibilityState={{ disabled: desactive }}
        disabled={desactive}
        onPress={onPress}
        style={({ pressed }) => [
          styles.bouton,
          {
            backgroundColor: fond === 'rouge' ? COULEURS_JEUX.rouge : COULEURS_JEUX.bleu,
            borderTopLeftRadius: hg,
            borderTopRightRadius: hd,
            borderBottomRightRadius: bd,
            borderBottomLeftRadius: bg,
            transform: [{ rotate: `${inclinaison}deg` }],
            // Désactivé : niveaux de gris ; l'opacité finale vient de l'apparition.
            filter: desactive ? 'grayscale(1)' : undefined,
            opacity: !desactive && pressed ? 0.85 : 1,
          },
        ]}
      >
        {fondDessin}
        {libelleDessin}
        <Text style={styles.sousTitre}>{sousTitre}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bouton: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1.4,
    borderColor: `rgba(${GRAPHITE}, 0.45)`,
    boxShadow: `1.5px 2px 0px rgba(${GRAPHITE}, 0.22)`,
    overflow: 'hidden',
  },
  sousTitre: {
    position: 'relative',
    fontFamily: POLICES.nunito700,
    fontSize: 15,
    color: '#FFFFFF',
  },
});
