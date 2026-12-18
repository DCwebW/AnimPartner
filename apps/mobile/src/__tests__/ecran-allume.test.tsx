import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { EcranDuMoment } from '@/enigmes/EcranDuMoment';
import { CLE_ECRAN_ALLUME, ecrireEcranAllume, lireEcranAllume } from '@/reglages/ecranAllume';
import { reinitialiserEcranAllume } from '@/reglages/useEcranAllume';
import { reinitialiserModeTheme } from '@/reglages/useModeTheme';
import { reinitialiserPrenom } from '@/reglages/usePrenom';

jest.mock('expo-keep-awake', () => ({
  activateKeepAwakeAsync: jest.fn(() => Promise.resolve()),
  deactivateKeepAwake: jest.fn(() => Promise.resolve()),
}));

const activer = activateKeepAwakeAsync as jest.Mock;
const desactiver = deactivateKeepAwake as jest.Mock;

beforeEach(async () => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  await AsyncStorage.clear();
  reinitialiserPrenom();
  reinitialiserModeTheme();
  reinitialiserEcranAllume();
});
afterEach(() => jest.useRealTimers());

const maintenant = () => new Date(2026, 3, 15, 14);

async function avancer(ms = 1000) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

async function rendre() {
  const rendu = await render(<EcranDuMoment maintenant={maintenant} />, {
    wrapper: GestureHandlerRootView,
  });
  await avancer(50);
  return rendu;
}

async function ouvrirFeuille() {
  await fireEvent.press(screen.getByRole('button', { name: 'Paramètres' }));
  await avancer();
}

const interrupteur = () => screen.getByRole('switch', { name: 'Garder l’écran allumé' });

describe('stockage du réglage', () => {
  it('écrit puis relit la valeur', async () => {
    await ecrireEcranAllume(true);
    expect(await lireEcranAllume()).toBe(true);
    await ecrireEcranAllume(false);
    expect(await lireEcranAllume()).toBe(false);
  });

  it('donne false si la clé manque, est illisible ou n’est pas un booléen', async () => {
    expect(await lireEcranAllume()).toBe(false);
    await AsyncStorage.setItem(CLE_ECRAN_ALLUME, '{cassé');
    expect(await lireEcranAllume()).toBe(false);
    await AsyncStorage.setItem(CLE_ECRAN_ALLUME, JSON.stringify('oui'));
    expect(await lireEcranAllume()).toBe(false);
  });

  it('donne false si la lecture échoue', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('illisible'));
    expect(await lireEcranAllume()).toBe(false);
  });
});

describe('verrou d’éveil', () => {
  it('n’active rien quand le réglage est désactivé (valeur par défaut)', async () => {
    await rendre();
    expect(activer).not.toHaveBeenCalled();
  });

  it('active l’écran au montage quand le réglage est activé, et le relâche au démontage', async () => {
    await ecrireEcranAllume(true);
    const rendu = await rendre();
    expect(activer).toHaveBeenCalledTimes(1);
    expect(desactiver).not.toHaveBeenCalled();
    await rendu.unmount();
    expect(desactiver).toHaveBeenCalledTimes(1);
    expect(desactiver).toHaveBeenCalledWith(activer.mock.calls[0]![0]);
  });

  it('reste actif pendant que la feuille des paramètres est ouverte', async () => {
    await ecrireEcranAllume(true);
    await rendre();
    await ouvrirFeuille();
    expect(screen.getByLabelText('Ton prénom')).toBeOnTheScreen();
    expect(activer).toHaveBeenCalledTimes(1);
    expect(desactiver).not.toHaveBeenCalled();
  });

  it('s’active et se relâche avec l’interrupteur', async () => {
    await rendre();
    await ouvrirFeuille();
    await fireEvent.press(interrupteur());
    await avancer(50);
    expect(activer).toHaveBeenCalledTimes(1);
    await fireEvent.press(interrupteur());
    await avancer(50);
    expect(desactiver).toHaveBeenCalledTimes(1);
  });

  it('ne casse pas l’écran si le verrou est refusé', async () => {
    activer.mockRejectedValueOnce(new Error('non pris en charge'));
    await ecrireEcranAllume(true);
    await rendre();
    expect(screen.getByRole('button', { name: 'Voir la réponse' })).toBeOnTheScreen();
  });
});

describe('rangée « Garder l’écran allumé »', () => {
  it('a le rôle switch, éteint par défaut, avec son texte d’aide', async () => {
    await rendre();
    await ouvrirFeuille();
    expect(interrupteur()).toBeOnTheScreen();
    expect(interrupteur().props.accessibilityState).toMatchObject({ checked: false });
    expect(screen.getByText('Pendant la lecture des énigmes')).toBeOnTheScreen();
  });

  it('suit le réglage mémorisé', async () => {
    await ecrireEcranAllume(true);
    await rendre();
    await ouvrirFeuille();
    expect(interrupteur().props.accessibilityState).toMatchObject({ checked: true });
  });

  it('bascule au toucher et mémorise le choix', async () => {
    await rendre();
    await ouvrirFeuille();
    await fireEvent.press(interrupteur());
    expect(interrupteur().props.accessibilityState).toMatchObject({ checked: true });
    await avancer(50);
    expect(await lireEcranAllume()).toBe(true);
    await fireEvent.press(interrupteur());
    expect(interrupteur().props.accessibilityState).toMatchObject({ checked: false });
    await avancer(50);
    expect(await lireEcranAllume()).toBe(false);
  });
});
