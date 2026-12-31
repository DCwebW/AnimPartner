import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

/** Effacement du contenu avant de changer d'écran. */
export const DUREE_SORTIE_MS = 180;
/** Hauteur dont le contenu monte en s'effaçant, dans le sens de l'arrivée du suivant. */
const MONTEE_SORTIE = 16;

/**
 * Efface le contenu en douceur, puis change d'écran : le travail d'ouverture du suivant tombe
 * quand plus rien ne bouge. Le contenu revient dès que l'écran reprend le focus.
 */
export function useSortie() {
  const reduit = useReducedMotion();
  const presence = useSharedValue(1);
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);

  useFocusEffect(
    useCallback(() => {
      presence.set(1);
      return () => {
        if (minuteur.current) clearTimeout(minuteur.current);
        minuteur.current = null;
      };
    }, [presence]),
  );

  const sortir = (suite: () => void) => {
    // Un second appui pendant la sortie n'ouvre pas l'écran deux fois.
    if (minuteur.current) return;
    if (reduit) {
      suite();
      return;
    }
    presence.set(withTiming(0, { duration: DUREE_SORTIE_MS, easing: Easing.out(Easing.quad) }));
    minuteur.current = setTimeout(suite, DUREE_SORTIE_MS);
  };

  const style = useAnimatedStyle(() => ({
    opacity: presence.get(),
    transform: [{ translateY: (presence.get() - 1) * MONTEE_SORTIE }],
  }));

  return { sortir, style };
}
