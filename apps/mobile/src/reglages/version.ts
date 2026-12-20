import Constants from 'expo-constants';

/** La version de l'application, lue dans la configuration Expo ; `null` si elle manque. */
export function versionApplication(): string | null {
  const version = Constants.expoConfig?.version;
  return typeof version === 'string' && version.trim() !== '' ? version.trim() : null;
}
