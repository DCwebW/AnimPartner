import { CATALOGUE, compterEnigmes } from '@animpartner/shared';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { EcranDuMoment } from '@/enigmes/EcranDuMoment';
import { reinitialiserModeTheme } from '@/reglages/useModeTheme';
import { reinitialiserPrenom } from '@/reglages/usePrenom';

// Version simulée, modifiable d'un test à l'autre.
const mockConfig: { expoConfig: { version?: string } | null } = {
  expoConfig: { version: '1.2.3' },
};
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    get expoConfig() {
      return mockConfig.expoConfig;
    },
  },
}));

beforeEach(async () => {
  jest.useFakeTimers();
  mockConfig.expoConfig = { version: '1.2.3' };
  await AsyncStorage.clear();
  reinitialiserPrenom();
  reinitialiserModeTheme();
});
afterEach(() => jest.useRealTimers());

const maintenant = () => new Date(2026, 3, 15, 14);

async function avancer(ms = 1000) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

async function ouvrirAPropos() {
  await render(<EcranDuMoment maintenant={maintenant} />, { wrapper: GestureHandlerRootView });
  await avancer(50);
  await fireEvent.press(screen.getByRole('button', { name: 'Paramètres' }));
  await avancer();
  await fireEvent.press(screen.getByRole('button', { name: /^À propos/ }));
  await avancer();
}

/** Le volet qui porte le titre « À propos », caché ou non. */
function volet() {
  let noeud = screen.getByText(/au catalogue$/, { includeHiddenElements: true }).parent;
  while (noeud && noeud.props.pointerEvents === undefined) noeud = noeud.parent;
  if (!noeud) throw new Error('volet introuvable');
  return noeud;
}

describe('volet « À propos »', () => {
  it('la rangée « À propos » ouvre le volet, la flèche ramène aux paramètres', async () => {
    await ouvrirAPropos();
    expect(screen.getByRole('header', { name: 'À propos' })).toBeOnTheScreen();
    expect(screen.queryByLabelText('Ton prénom')).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Retour aux paramètres' }));
    await avancer();
    expect(screen.getByLabelText('Ton prénom')).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: 'À propos' })).not.toBeOnTheScreen();
  });

  it('le retour Android ramène au volet Paramètres avant de fermer la feuille', async () => {
    await ouvrirAPropos();
    await act(async () => {
      screen.getByTestId('modale-parametres').props.onRequestClose();
    });
    await avancer();
    expect(screen.getByLabelText('Ton prénom')).toBeOnTheScreen();
  });

  it('au retour, le volet glisse jusqu’au bout avant de disparaître', async () => {
    await ouvrirAPropos();
    await fireEvent.press(screen.getByRole('button', { name: 'Retour aux paramètres' }));
    await avancer(100);
    // Caché au lecteur d'écran dès le départ, mais encore affiché pendant le glissement.
    expect(volet()).not.toHaveStyle({ display: 'none' });
    await avancer();
    expect(volet()).toHaveStyle({ display: 'none' });
  });

  it('affiche la version simulée', async () => {
    await ouvrirAPropos();
    expect(screen.getByText('Version 1.2.3')).toBeOnTheScreen();
  });

  it('sans version, la ligne disparaît', async () => {
    mockConfig.expoConfig = null;
    await ouvrirAPropos();
    expect(screen.queryByText(/^Version/)).not.toBeOnTheScreen();
    expect(screen.getByText(/au catalogue$/)).toBeOnTheScreen();
  });

  it('donne la taille du catalogue', async () => {
    await ouvrirAPropos();
    const n = compterEnigmes(CATALOGUE);
    expect(
      screen.getByText(n >= 2 ? `${n} énigmes au catalogue` : `${n} énigme au catalogue`),
    ).toBeOnTheScreen();
  });

  it('porte la promesse de confidentialité et les crédits des polices', async () => {
    await ouvrirAPropos();
    expect(
      screen.getByText(
        'Tes réglages restent sur ce téléphone. Aucune donnée sur les enfants n’est collectée.',
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Polices\u00a0: Fraunces et Nunito Sans, sous licence SIL Open Font License.',
      ),
    ).toBeOnTheScreen();
  });
});
