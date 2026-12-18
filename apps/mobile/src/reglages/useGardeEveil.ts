import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';

const ETIQUETTE = 'animpartner:ecran-enigme';

/**
 * Garde l'écran allumé tant que `actif` est vrai et que le composant est monté ; la veille
 * revient au démontage ou quand `actif` repasse à faux. Sur le web, la bibliothèque ne fait rien
 * si le navigateur ne prend pas en charge le verrou d'éveil.
 */
export function useGardeEveil(actif: boolean) {
  useEffect(() => {
    if (!actif) return;
    // Un refus (verrou non pris en charge) ne doit jamais casser l'écran.
    activateKeepAwakeAsync(ETIQUETTE).catch(() => {});
    return () => {
      deactivateKeepAwake(ETIQUETTE).catch(() => {});
    };
  }, [actif]);
}
