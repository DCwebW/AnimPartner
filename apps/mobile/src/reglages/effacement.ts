import AsyncStorage from '@react-native-async-storage/async-storage';

import { remettreAgeGroupeParDefaut } from './useAgeGroupe';
import { remettreEcranAllumeParDefaut } from './useEcranAllume';
import { remettreModeThemeParDefaut } from './useModeTheme';
import { remettrePrenomParDefaut } from './usePrenom';

/** Toutes les clés que l'application garde sur le téléphone portent ce préfixe. */
export const PREFIXE_REGLAGES = 'animpartner:';

/** Supprime toutes les clés `animpartner:*` du stockage, et aucune autre. */
export async function effacerReglages(): Promise<void> {
  const cles = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(cles.filter((cle) => cle.startsWith(PREFIXE_REGLAGES)));
}

/**
 * Efface le stockage puis remet en mémoire les valeurs par défaut, sans redémarrer. Si
 * l'effacement échoue, l'erreur remonte et rien n'est remis à zéro en mémoire.
 */
export async function toutEffacer(): Promise<void> {
  await effacerReglages();
  remettrePrenomParDefaut();
  remettreAgeGroupeParDefaut();
  remettreModeThemeParDefaut();
  remettreEcranAllumeParDefaut();
}
