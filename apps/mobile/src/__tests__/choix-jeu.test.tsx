import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useRouter } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { EcranAccueil } from '@/accueil/EcranAccueil';
import { AccueilPrenom } from '@/enigmes/AccueilPrenom';
import { ecrirePrenom } from '@/reglages/prenom';
import { reinitialiserModeTheme } from '@/reglages/useModeTheme';
import { reinitialiserPrenom } from '@/reglages/usePrenom';

const midi = () => new Date(2026, 3, 15, 12);

beforeEach(async () => {
  await AsyncStorage.clear();
  reinitialiserPrenom();
  reinitialiserModeTheme();
  jest.mocked(useRouter().push).mockClear();
});

const ouvrir = () =>
  render(<EcranAccueil maintenant={midi} />, { wrapper: GestureHandlerRootView });

describe('choix du jeu', () => {
  it('affiche Énigmes, Questions et En vrac dans cet ordre, avec leurs libellés', async () => {
    await ouvrir();
    const boutons = screen.getAllByRole('button');
    expect(boutons.map((b) => b.props.accessibilityLabel)).toEqual([
      'Énigmes, devine qui je suis',
      'Questions, bientôt disponible',
      'En vrac, bientôt disponible',
    ]);
    expect(screen.getByText('Devine qui je suis')).toBeOnTheScreen();
    expect(screen.getByText('Des questions toutes simples')).toBeOnTheScreen();
    expect(screen.getByText('Énigmes et questions mélangées')).toBeOnTheScreen();
  });

  it('marque Questions et En vrac comme désactivés, pas Énigmes', async () => {
    await ouvrir();
    expect(screen.getByRole('button', { name: 'Énigmes, devine qui je suis' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Questions, bientôt disponible' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'En vrac, bientôt disponible' })).toBeDisabled();
  });

  it("toucher Énigmes ouvre l'écran d'énigme", async () => {
    await ouvrir();
    await fireEvent.press(screen.getByRole('button', { name: 'Énigmes, devine qui je suis' }));
    await waitFor(() => expect(useRouter().push).toHaveBeenCalledWith('/enigmes'));
  });

  it('toucher Questions ou En vrac ne fait rien', async () => {
    await ouvrir();
    await fireEvent.press(screen.getByRole('button', { name: 'Questions, bientôt disponible' }));
    await fireEvent.press(screen.getByRole('button', { name: 'En vrac, bientôt disponible' }));
    expect(useRouter().push).not.toHaveBeenCalled();
  });

  it('salue avec le prénom et la date, sans engrenage ni entonnoir', async () => {
    await ecrirePrenom('Camille');
    await ouvrir();
    expect(screen.getByRole('header', { name: 'Bonjour, Camille' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /Paramètres|âge/ })).toBeNull();
  });

  it('la question du prénom passe avant le choix à la première ouverture', async () => {
    await render(<AccueilPrenom maintenant={midi} />, { wrapper: GestureHandlerRootView });
    expect(screen.getByRole('button', { name: 'C’est parti' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Énigmes, devine qui je suis' })).toBeNull();
  });
});
