import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { EcranDuMoment } from '@/enigmes/EcranDuMoment';
import { CLE_AGE_GROUPE } from '@/reglages/ageGroupe';
import { CLE_ECRAN_ALLUME } from '@/reglages/ecranAllume';
import { PREFIXE_REGLAGES, effacerReglages } from '@/reglages/effacement';
import { CLE_MODE_THEME } from '@/reglages/modeTheme';
import { CLE_PRENOM } from '@/reglages/prenom';
import { reinitialiserAgeGroupe } from '@/reglages/useAgeGroupe';
import { reinitialiserEcranAllume } from '@/reglages/useEcranAllume';
import { reinitialiserModeTheme } from '@/reglages/useModeTheme';
import { reinitialiserPrenom } from '@/reglages/usePrenom';

jest.mock('expo-keep-awake', () => ({
  activateKeepAwakeAsync: jest.fn(() => Promise.resolve()),
  deactivateKeepAwake: jest.fn(() => Promise.resolve()),
}));

beforeEach(async () => {
  jest.useFakeTimers();
  jest.restoreAllMocks();
  await AsyncStorage.clear();
  reinitialiserPrenom();
  reinitialiserModeTheme();
  reinitialiserAgeGroupe();
  reinitialiserEcranAllume();
});
afterEach(() => jest.useRealTimers());

// Mercredi 15 avril 2026, 14 h : thème automatique = beau temps.
const maintenant = () => new Date(2026, 3, 15, 14);

async function avancer(ms = 1000) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

async function rendre() {
  await render(<EcranDuMoment maintenant={maintenant} />, { wrapper: GestureHandlerRootView });
  await avancer(50);
}

async function ouvrirFeuille() {
  await fireEvent.press(screen.getByRole('button', { name: 'Paramètres' }));
  await avancer();
}

async function remplirReglages() {
  await AsyncStorage.setItem(CLE_PRENOM, JSON.stringify('Camille'));
  await AsyncStorage.setItem(CLE_AGE_GROUPE, JSON.stringify(7));
  await AsyncStorage.setItem(CLE_MODE_THEME, JSON.stringify('nuit'));
  await AsyncStorage.setItem(CLE_ECRAN_ALLUME, JSON.stringify(true));
}

describe('effacerReglages', () => {
  it('supprime toutes les clés animpartner:* et garde les autres', async () => {
    await remplirReglages();
    await AsyncStorage.setItem(`${PREFIXE_REGLAGES}futur`, '1');
    await AsyncStorage.setItem('autre:test', 'garde');
    await effacerReglages();
    expect(await AsyncStorage.getAllKeys()).toEqual(['autre:test']);
  });
});

describe('effacement depuis les paramètres', () => {
  it('toucher « Effacer mes données » déplie la confirmation sans rien effacer', async () => {
    await remplirReglages();
    await rendre();
    await ouvrirFeuille();
    await fireEvent.press(screen.getByRole('button', { name: 'Effacer mes données' }));
    await avancer();
    expect(
      screen.getByText(
        'Le prénom, l’âge du groupe et les réglages seront effacés de ce téléphone.',
      ),
    ).toBeTruthy();
    expect(await AsyncStorage.getItem(CLE_PRENOM)).not.toBeNull();
  });

  it('« Annuler » referme sans rien effacer', async () => {
    await remplirReglages();
    await rendre();
    await ouvrirFeuille();
    await fireEvent.press(screen.getByRole('button', { name: 'Effacer mes données' }));
    await avancer();
    await fireEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await avancer();
    expect(screen.queryByRole('button', { name: 'Tout effacer' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Effacer mes données' })).toBeTruthy();
    expect(await AsyncStorage.getAllKeys()).toHaveLength(4);
  });

  it('« Tout effacer » vide le stockage et remet les valeurs par défaut sans redémarrer', async () => {
    await remplirReglages();
    await rendre();
    expect(screen.getByText(/Camille/)).toBeTruthy();
    await ouvrirFeuille();
    await fireEvent.press(screen.getByRole('button', { name: 'Effacer mes données' }));
    await avancer();
    await fireEvent.press(screen.getByRole('button', { name: 'Tout effacer' }));
    await avancer();
    expect(await AsyncStorage.getAllKeys()).toEqual([]);
    expect(screen.queryByText(/Camille/)).toBeNull();
    expect(screen.queryByText(/Bonsoir/)).toBeNull();
    expect(screen.getByText(/Bonjour/)).toBeTruthy();
  });

  it('un échec de multiRemove affiche le message et laisse les réglages en mémoire', async () => {
    await remplirReglages();
    await rendre();
    jest.spyOn(AsyncStorage, 'multiRemove').mockRejectedValueOnce(new Error('échec'));
    await ouvrirFeuille();
    await fireEvent.press(screen.getByRole('button', { name: 'Effacer mes données' }));
    await avancer();
    await fireEvent.press(screen.getByRole('button', { name: 'Tout effacer' }));
    await avancer();
    expect(screen.getByText('L’effacement n’a pas abouti. Réessaie.')).toBeTruthy();
    expect(await AsyncStorage.getItem(CLE_PRENOM)).not.toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Fermer les paramètres' }));
    await avancer();
    expect(screen.getByText(/Camille/)).toBeTruthy();
  });
});
