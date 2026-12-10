import { calendrierApparition, type RangBouton } from '@animpartner/shared';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { useLancementTermine } from '@/lancement/LancementContext';

/**
 * Apparition d'un bouton : il glisse depuis la gauche en devenant opaque, après ses
 * prédécesseurs. Elle se rejoue à chaque arrivée sur l'écran, une fois le lancement retiré.
 * Animations réduites : pas de glissement, seulement le fondu.
 */
export function useApparition(rang: RangBouton, desactive: boolean) {
  const lancementTermine = useLancementTermine();
  const reduit = useReducedMotion();
  const progres = useSharedValue(0);
  const { delaiMs, dureeMs, departX, opaciteFinale } = calendrierApparition(rang, desactive);

  useFocusEffect(
    useCallback(() => {
      // Sous l'écran de lancement, le bouton attend, invisible.
      if (!lancementTermine) return;
      progres.set(0);
      progres.set(
        withDelay(delaiMs, withTiming(1, { duration: dureeMs, easing: Easing.out(Easing.cubic) })),
      );
      return () => cancelAnimation(progres);
    }, [lancementTermine, progres, delaiMs, dureeMs]),
  );

  return useAnimatedStyle(() => ({
    opacity: progres.get() * opaciteFinale,
    transform: reduit ? [] : [{ translateX: (1 - progres.get()) * departX }],
  }));
}
