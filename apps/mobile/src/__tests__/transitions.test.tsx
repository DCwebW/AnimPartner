import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ReduceMotion, getAnimatedStyle, withDelay, withTiming } from 'react-native-reanimated';

import { AccueilPrenom } from '@/enigmes/AccueilPrenom';
import { EcranDuMoment } from '@/enigmes/EcranDuMoment';
import { ecrirePrenom } from '@/reglages/prenom';
import { reinitialiserAgeGroupe } from '@/reglages/useAgeGroupe';
import { reinitialiserModeTheme } from '@/reglages/useModeTheme';
import { reinitialiserPrenom } from '@/reglages/usePrenom';

let mockAnimationsReduites = false;
jest.mock('react-native-reanimated', () => {
  const reel = jest.requireActual('react-native-reanimated');
  return {
    __esModule: true,
    ...reel,
    useReducedMotion: () => mockAnimationsReduites,
    withTiming: jest.fn(reel.withTiming),
    withDelay: jest.fn(reel.withDelay),
  };
});

type Style = { opacity: number; transform: { translateY: number }[] };

const midi = () => new Date(2026, 3, 15, 12);

const avancer = (ms: number) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });

const styleDe = (testID: string) =>
  (getAnimatedStyle as unknown as (e: unknown) => Style)(screen.getByTestId(testID));

const ouvrirAccueil = () =>
  render(<AccueilPrenom maintenant={midi} />, { wrapper: GestureHandlerRootView });
const ouvrirEnigmes = () =>
  render(<EcranDuMoment maintenant={midi} />, { wrapper: GestureHandlerRootView });

beforeEach(async () => {
  jest.useFakeTimers();
  mockAnimationsReduites = false;
  await AsyncStorage.clear();
  reinitialiserPrenom();
  reinitialiserModeTheme();
  reinitialiserAgeGroupe();
});
afterEach(() => {
  jest.useRealTimers();
});

describe('passage de l’accueil aux énigmes', () => {
  it("l'écran d'énigme est prêt dès sa première image, sans attendre le stockage", async () => {
    await ecrirePrenom('Camille');
    const accueil = await ouvrirAccueil();
    await avancer(1000);
    await accueil.unmount();
    // Une lecture lancée maintenant ne répondrait jamais.
    const lire = jest.mocked(AsyncStorage.getItem);
    const lectureSimulee = lire.getMockImplementation();
    lire.mockImplementation(() => new Promise(() => {}));
    try {
      await ouvrirEnigmes();
      expect(screen.getByRole('header', { name: 'Bonjour, Camille' })).toBeOnTheScreen();
    } finally {
      lire.mockImplementation(lectureSimulee);
    }
  });

  it("les boutons s'effacent avant le changement d'écran, ouvert une seule fois", async () => {
    jest.mocked(useRouter().push).mockClear();
    await ecrirePrenom('Camille');
    await ouvrirAccueil();
    await avancer(1000);
    const bouton = screen.getByRole('button', { name: 'Énigmes, devine qui je suis' });
    await fireEvent.press(bouton);
    await fireEvent.press(bouton);
    await avancer(100);
    expect(useRouter().push).not.toHaveBeenCalled();
    expect(styleDe('sortie-boutons').opacity).toBeLessThan(1);
    await avancer(200);
    expect(useRouter().push).toHaveBeenCalledTimes(1);
    expect(styleDe('sortie-boutons').opacity).toBe(0);
  });

  it("l'étiquette puis les boutons montent à leur place en devenant opaques", async () => {
    await ouvrirEnigmes();
    await avancer(300);
    const etiquette = styleDe('entree-etiquette');
    const actions = styleDe('entree-actions');
    expect(etiquette.opacity).toBeGreaterThan(0);
    expect(etiquette.opacity).toBeLessThan(1);
    expect(etiquette.transform[0]?.translateY).toBeGreaterThan(0);
    // Les boutons suivent l'étiquette.
    expect(actions.opacity).toBeLessThan(etiquette.opacity);

    await avancer(800);
    for (const id of ['entree-etiquette', 'entree-actions']) {
      expect(styleDe(id).opacity).toBe(1);
      expect(styleDe(id).transform[0]?.translateY).toBe(0);
    }
  });

  it('animations réduites : un fondu, sans mouvement', async () => {
    mockAnimationsReduites = true;
    await ouvrirEnigmes();
    await avancer(50);
    expect(styleDe('entree-etiquette').opacity).toBeLessThan(1);
    expect(styleDe('entree-etiquette').transform).toEqual([]);
    await avancer(300);
    expect(styleDe('entree-etiquette').opacity).toBe(1);
    // Sans `Never`, Reanimated sauterait lui-même le fondu sur le téléphone.
    expect(withTiming).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ duration: 160, reduceMotion: ReduceMotion.Never }),
    );
    expect(withDelay).toHaveBeenCalledWith(0, expect.anything(), ReduceMotion.Never);
  });
});

describe('passage du prénom à l’accueil', () => {
  it("l'accueil apparaît en fondu", async () => {
    await ecrirePrenom('Camille');
    await ouvrirAccueil();
    await avancer(100);
    expect(styleDe('entree-accueil').opacity).toBeLessThan(1);
    await avancer(1000);
    expect(styleDe('entree-accueil').opacity).toBe(1);
  });
});

describe('ouverture des paramètres', () => {
  it('le volet Thème et ses bandeaux attendent que la feuille soit ouverte', async () => {
    const theme = () => screen.queryByText('Appliquer', { includeHiddenElements: true });
    await ouvrirEnigmes();
    await avancer(1000);
    await fireEvent.press(screen.getByRole('button', { name: 'Paramètres' }));
    await avancer(500);
    expect(screen.getByRole('header', { name: 'Paramètres' })).toBeOnTheScreen();
    expect(theme()).toBeNull();
    await avancer(500);
    expect(theme()).not.toBeNull();
  });

  it('touché plus tôt, « Changer de thème » ouvre quand même le volet', async () => {
    await ouvrirEnigmes();
    await avancer(1000);
    await fireEvent.press(screen.getByRole('button', { name: 'Paramètres' }));
    await avancer(400);
    await fireEvent.press(screen.getByRole('button', { name: /^Changer de thème/ }));
    await avancer(1000);
    expect(screen.getByRole('header', { name: 'Thème' })).toBeOnTheScreen();
  });
});
