import AsyncStorage from '@react-native-async-storage/async-storage';

export const CLE_ECRAN_ALLUME = 'animpartner:ecran-allume';

/** Lit le réglage ; toute valeur absente ou illisible donne `false` (écran en veille normale). */
export async function lireEcranAllume(): Promise<boolean> {
  try {
    const brut = await AsyncStorage.getItem(CLE_ECRAN_ALLUME);
    if (brut === null) return false;
    return JSON.parse(brut) === true;
  } catch {
    return false;
  }
}

export async function ecrireEcranAllume(allume: boolean): Promise<void> {
  await AsyncStorage.setItem(CLE_ECRAN_ALLUME, JSON.stringify(allume));
}
