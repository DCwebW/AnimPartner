import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import Accueil from '@/app/index';
import { reinitialiserModeTheme } from '@/reglages/useModeTheme';
import { reinitialiserPrenom } from '@/reglages/usePrenom';

describe("Écran d'accueil", () => {
  // L'accueil suit l'heure du téléphone : on la fixe en début d'après-midi.
  beforeAll(() => {
    jest.useFakeTimers({
      doNotFake: [
        'setTimeout',
        'clearTimeout',
        'setInterval',
        'clearInterval',
        'setImmediate',
        'clearImmediate',
        'nextTick',
        'queueMicrotask',
        'requestAnimationFrame',
        'cancelAnimationFrame',
      ],
    });
    jest.setSystemTime(new Date(2026, 3, 15, 14));
  });
  afterAll(() => jest.useRealTimers());

  beforeEach(async () => {
    await AsyncStorage.clear();
    reinitialiserPrenom();
    reinitialiserModeTheme();
  });

  it('montre le choix du jeu dans le thème du moment, pas une énigme', async () => {
    await render(<Accueil />, { wrapper: GestureHandlerRootView });
    // Première ouverture : la question du prénom passe avant le choix.
    await fireEvent.press(screen.getByRole('button', { name: 'Plus tard' }));

    expect(screen.getByRole('header', { name: 'Bonjour' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Énigmes, devine qui je suis' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Voir la réponse' })).toBeNull();
  });
});
