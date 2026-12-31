import { useEffect } from 'react';
import {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { apresAffichage } from './apresAffichage';

/** Durée de l'entrée d'un contenu dans l'écran. */
export const DUREE_ENTREE_MS = 420;
/** Fondu seul, quand le système demande de réduire les animations. */
export const DUREE_ENTREE_REDUITE_MS = 160;

type Options = {
  /** Attente avant de démarrer, pour enchaîner plusieurs éléments. */
  delaiMs?: number;
  /** Hauteur dont le contenu monte en arrivant ; 0 : un simple fondu. */
  montee?: number;
};

/**
 * Entrée d'un contenu au montage : il devient opaque en montant à sa place. Animations
 * réduites : un fondu court, sans mouvement ni attente.
 */
export function useEntree({ delaiMs = 0, montee = 0 }: Options = {}) {
  const reduit = useReducedMotion();
  const progres = useSharedValue(0);

  useEffect(() => {
    return apresAffichage(() =>
      progres.set(
        withDelay(
          reduit ? 0 : delaiMs,
          withTiming(1, {
            duration: reduit ? DUREE_ENTREE_REDUITE_MS : DUREE_ENTREE_MS,
            easing: Easing.out(Easing.cubic),
            // La réduction est traitée ici : sans `Never`, le fondu serait sauté.
            reduceMotion: ReduceMotion.Never,
          }),
          ReduceMotion.Never,
        ),
      ),
    );
    // Au montage seulement : l'entrée ne se rejoue pas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return useAnimatedStyle(() => ({
    opacity: progres.get(),
    transform: reduit ? [] : [{ translateY: (1 - progres.get()) * montee }],
  }));
}
