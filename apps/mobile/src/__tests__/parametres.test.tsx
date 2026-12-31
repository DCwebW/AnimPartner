import AsyncStorage from '@react-native-async-storage/async-storage';
import { optionsTheme } from '@animpartner/shared';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { EcranDuMoment } from '@/enigmes/EcranDuMoment';
import { CLE_MODE_THEME } from '@/reglages/modeTheme';
import { CLE_PRENOM } from '@/reglages/prenom';
import { reinitialiserModeTheme } from '@/reglages/useModeTheme';
import { reinitialiserPrenom } from '@/reglages/usePrenom';

beforeEach(async () => {
  jest.useFakeTimers();
  await AsyncStorage.clear();
  reinitialiserPrenom();
  reinitialiserModeTheme();
});
afterEach(() => jest.useRealTimers());

// Mercredi 15 avril 2026, 14 h : thème automatique = beau temps.
const maintenant = () => new Date(2026, 3, 15, 14);

async function rendre() {
  await render(<EcranDuMoment maintenant={maintenant} />, { wrapper: GestureHandlerRootView });
  await act(async () => {
    jest.advanceTimersByTime(50);
  });
}

async function avancer(ms = 1000) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

const engrenage = () => screen.getByRole('button', { name: 'Paramètres' });

async function ouvrirFeuille() {
  await fireEvent.press(engrenage());
  await avancer();
}

async function ouvrirThemes() {
  await ouvrirFeuille();
  await fireEvent.press(screen.getByRole('button', { name: /^Changer de thème/ }));
  await avancer();
}

describe('engrenage', () => {
  it('est un bouton « Paramètres » qui ouvre la feuille sans changer l’énigme', async () => {
    await rendre();
    expect(screen.queryByLabelText('Ton prénom')).not.toBeOnTheScreen();
    await ouvrirFeuille();
    expect(screen.getByLabelText('Ton prénom')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Paramètres' })).toBeOnTheScreen();
    // L'énigme est toujours là, au même recto.
    expect(screen.getByRole('button', { name: 'Voir la réponse' })).toBeOnTheScreen();
  });

  it('ne monte aucune vignette de thème tant que le volet Thème n’est pas demandé', async () => {
    await rendre();
    await ouvrirFeuille();
    const carnaval = () =>
      screen.queryAllByTestId('bandeau-carnaval', { includeHiddenElements: true });
    expect(carnaval()).toHaveLength(0);
    await fireEvent.press(screen.getByRole('button', { name: /^Changer de thème/ }));
    await avancer();
    expect(carnaval()).toHaveLength(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Retour aux paramètres' }));
    await avancer();
    expect(carnaval()).toHaveLength(0);
  });

  it('fermée depuis le volet Thème, la feuille se rouvre sans remonter les vignettes', async () => {
    await rendre();
    await ouvrirThemes();
    await fireEvent.press(
      screen.getAllByRole('button', {
        name: 'Fermer les paramètres',
        includeHiddenElements: true,
      })[0]!,
    );
    await avancer();
    await ouvrirFeuille();
    expect(screen.getByLabelText('Ton prénom')).toBeOnTheScreen();
    expect(
      screen.queryAllByTestId('bandeau-carnaval', { includeHiddenElements: true }),
    ).toHaveLength(0);
  });

  it('existe aussi au verso', async () => {
    await rendre();
    await fireEvent.press(screen.getByRole('button', { name: 'Voir la réponse' }));
    await avancer();
    expect(engrenage()).toBeOnTheScreen();
  });

  it('se ferme par le voile et par la croix', async () => {
    await rendre();
    await ouvrirFeuille();
    await fireEvent.press(screen.getAllByRole('button', { name: 'Fermer les paramètres' })[0]!);
    await avancer();
    expect(screen.queryByLabelText('Ton prénom')).not.toBeOnTheScreen();
    await ouvrirFeuille();
    await fireEvent.press(
      within(screen.getByRole('header', { name: 'Paramètres' }).parent!.parent!).getByRole(
        'button',
        { name: 'Fermer les paramètres' },
      ),
    );
    await avancer();
    expect(screen.queryByLabelText('Ton prénom')).not.toBeOnTheScreen();
  });
});

describe('prénom', () => {
  it('est prérempli avec le prénom enregistré', async () => {
    await AsyncStorage.setItem(CLE_PRENOM, JSON.stringify('Camille'));
    await rendre();
    await ouvrirFeuille();
    expect(screen.getByLabelText('Ton prénom').props.value).toBe('Camille');
    expect(screen.getByText('Il s’affiche dans le bonjour, en haut de l’écran.')).toBeOnTheScreen();
  });

  it('s’enregistre sans espaces autour à la validation du clavier, et la salutation suit', async () => {
    await rendre();
    await ouvrirFeuille();
    const champ = screen.getByLabelText('Ton prénom');
    await fireEvent.changeText(champ, '  Léa  ');
    await fireEvent(champ, 'submitEditing');
    await avancer(100);
    expect(await AsyncStorage.getItem(CLE_PRENOM)).toBe(JSON.stringify('Léa'));
    expect(screen.getByRole('header', { name: 'Bonjour, Léa' })).toBeOnTheScreen();
  });

  it('limite la saisie à 30 caractères', async () => {
    await rendre();
    await ouvrirFeuille();
    expect(screen.getByLabelText('Ton prénom').props.maxLength).toBe(30);
  });

  it('s’enregistre en quittant le champ', async () => {
    await rendre();
    await ouvrirFeuille();
    const champ = screen.getByLabelText('Ton prénom');
    await fireEvent.changeText(champ, 'Zoé');
    await fireEvent(champ, 'blur');
    await avancer(100);
    expect(await AsyncStorage.getItem(CLE_PRENOM)).toBe(JSON.stringify('Zoé'));
  });

  it('s’enregistre à la fermeture de la feuille', async () => {
    await rendre();
    await ouvrirFeuille();
    await fireEvent.changeText(screen.getByLabelText('Ton prénom'), 'Noa');
    await fireEvent.press(screen.getAllByRole('button', { name: 'Fermer les paramètres' })[0]!);
    await avancer();
    expect(await AsyncStorage.getItem(CLE_PRENOM)).toBe(JSON.stringify('Noa'));
    expect(screen.getByRole('header', { name: 'Bonjour, Noa' })).toBeOnTheScreen();
  });

  it('efface le prénom quand le champ est vidé, et la salutation redevient « Bonjour »', async () => {
    await AsyncStorage.setItem(CLE_PRENOM, JSON.stringify('Camille'));
    await rendre();
    expect(screen.getByRole('header', { name: 'Bonjour, Camille' })).toBeOnTheScreen();
    await ouvrirFeuille();
    const champ = screen.getByLabelText('Ton prénom');
    await fireEvent.changeText(champ, '   ');
    await fireEvent(champ, 'submitEditing');
    await avancer(100);
    expect(await AsyncStorage.getItem(CLE_PRENOM)).toBeNull();
    expect(screen.getByRole('header', { name: 'Bonjour' })).toBeOnTheScreen();
  });

  it('n’écrit rien quand le prénom n’a pas changé', async () => {
    await AsyncStorage.setItem(CLE_PRENOM, JSON.stringify('Camille'));
    await rendre();
    await ouvrirFeuille();
    (AsyncStorage.setItem as jest.Mock).mockClear();
    const champ = screen.getByLabelText('Ton prénom');
    await fireEvent(champ, 'blur');
    await fireEvent.press(screen.getAllByRole('button', { name: 'Fermer les paramètres' })[0]!);
    await avancer();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });
});

describe('volet Thème', () => {
  // La liste montre un bandeau animé par thème : chaque thème ajouté alourdit le rendu, surtout sur le runner de la CI.
  jest.setTimeout(30000);

  it('s’ouvre par « Changer de thème » et la flèche ramène aux paramètres', async () => {
    await rendre();
    await ouvrirFeuille();
    expect(screen.getByText('Actuel : Automatique')).toBeOnTheScreen();
    expect(screen.queryByTestId('groupe-theme')).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /^Changer de thème/ }));
    await avancer();
    expect(screen.getByRole('header', { name: 'Thème' })).toBeOnTheScreen();
    expect(screen.getByText('Le bandeau et les couleurs de l’écran.')).toBeOnTheScreen();
    // Le volet caché n'est plus lu.
    expect(screen.queryByLabelText('Ton prénom')).not.toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Retour aux paramètres' }));
    await avancer();
    expect(screen.getByLabelText('Ton prénom')).toBeOnTheScreen();
    expect(screen.queryByTestId('groupe-theme')).not.toBeOnTheScreen();
  });

  it('le retour Android ramène au volet Paramètres avant de fermer la feuille', async () => {
    await rendre();
    await ouvrirThemes();
    const modale = screen.getByTestId('modale-parametres');
    await act(async () => {
      modale.props.onRequestClose();
    });
    await avancer();
    expect(screen.getByLabelText('Ton prénom')).toBeOnTheScreen();
    await act(async () => {
      screen.getByTestId('modale-parametres').props.onRequestClose();
    });
    await avancer();
    expect(screen.queryByLabelText('Ton prénom')).not.toBeOnTheScreen();
  });

  it('liste un radiogroup « Thème » : Automatique, Un thème par jour, puis un radio par thème', async () => {
    await rendre();
    await ouvrirThemes();
    const groupe = screen.getByTestId('groupe-theme');
    expect(groupe.props.accessibilityRole).toBe('radiogroup');
    expect(groupe.props.accessibilityLabel).toBe('Thème');
    const radios = within(groupe).getAllByRole('radio');
    expect(radios).toHaveLength(optionsTheme().length);
    expect(radios[0]).toBeChecked();
    expect(radios.filter((r) => r.props.accessibilityState?.checked)).toHaveLength(1);
    expect(
      screen.getByRole('radio', {
        name: 'Automatique, Suit l’heure, la saison et les fêtes., thème actuel',
      }),
    ).toBeOnTheScreen();
    expect(
      screen.getByRole('radio', {
        name: 'Un thème par jour, Un paysage différent chaque jour, la nuit le soir.',
      }),
    ).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'Noël' })).toBeOnTheScreen();
  });

  it('« Appliquer » est inactif à l’ouverture ; choisir Noël l’active sans rien changer', async () => {
    await rendre();
    await ouvrirThemes();
    expect(screen.getByRole('button', { name: 'Appliquer' })).toBeDisabled();
    await fireEvent.press(screen.getByRole('radio', { name: 'Noël' }));
    expect(screen.getByRole('radio', { name: 'Noël' })).toBeChecked();
    expect(screen.getByRole('button', { name: 'Appliquer' })).toBeEnabled();
    expect(await AsyncStorage.getItem(CLE_MODE_THEME)).toBeNull();
    // Revenir sur l'option appliquée désactive de nouveau le bouton.
    await fireEvent.press(screen.getByRole('radio', { name: /^Automatique/ }));
    expect(screen.getByRole('button', { name: 'Appliquer' })).toBeDisabled();
  });

  it('« Appliquer » change le mode et ramène aux paramètres avec « Actuel : Noël »', async () => {
    await rendre();
    await ouvrirThemes();
    await fireEvent.press(screen.getByRole('radio', { name: 'Noël' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Appliquer' }));
    await avancer();
    expect(await AsyncStorage.getItem(CLE_MODE_THEME)).toBe(
      JSON.stringify({ mode: 'fixe', theme: 'noel' }),
    );
    expect(screen.getByText('Actuel : Noël')).toBeOnTheScreen();
    expect(screen.getByLabelText('Ton prénom')).toBeOnTheScreen();
  });

  it('après « Appliquer », rouvrir le volet montre l’option appliquée cochée et « Appliquer » inactif', async () => {
    await rendre();
    await ouvrirThemes();
    await fireEvent.press(screen.getByRole('radio', { name: 'Noël' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Appliquer' }));
    await avancer();
    await fireEvent.press(screen.getByRole('button', { name: /^Changer de thème/ }));
    await avancer();
    expect(screen.getByRole('radio', { name: 'Noël, thème actuel' })).toBeChecked();
    expect(screen.getByRole('button', { name: 'Appliquer' })).toBeDisabled();
  });

  it('abandonne la sélection non appliquée en revenant en arrière', async () => {
    await rendre();
    await ouvrirThemes();
    await fireEvent.press(screen.getByRole('radio', { name: 'Noël' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Retour aux paramètres' }));
    await avancer();
    expect(screen.getByText('Actuel : Automatique')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /^Changer de thème/ }));
    await avancer();
    expect(screen.getByRole('button', { name: 'Appliquer' })).toBeDisabled();
    expect(screen.getByRole('radio', { name: /^Automatique/ })).toBeChecked();
    expect(await AsyncStorage.getItem(CLE_MODE_THEME)).toBeNull();
  });

  it('abandonne aussi la sélection quand on ferme la feuille', async () => {
    await rendre();
    await ouvrirThemes();
    await fireEvent.press(screen.getByRole('radio', { name: 'Noël' }));
    await act(async () => {
      screen.getByTestId('modale-parametres').props.onRequestClose();
      screen.getByTestId('modale-parametres').props.onRequestClose();
    });
    await avancer();
    await ouvrirThemes();
    expect(screen.getByRole('button', { name: 'Appliquer' })).toBeDisabled();
  });
});
