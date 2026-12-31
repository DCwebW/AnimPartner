import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { EcranDuMoment } from '@/enigmes/EcranDuMoment';
import { reinitialiserModeTheme } from '@/reglages/useModeTheme';
import { reinitialiserPrenom } from '@/reglages/usePrenom';

// Les fonctions de fin données à `withTiming`. Sur téléphone, Reanimated les appelle sur le
// thread de l'interface : Babel doit en avoir fait des worklets, sinon l'app se ferme. Le web
// et Jest, qui n'ont qu'un thread, ne montrent pas cette erreur.
const mockFins: unknown[] = [];
jest.mock('react-native-reanimated', () => {
  const reel = jest.requireActual('react-native-reanimated');
  return new Proxy(reel, {
    get: (cible, cle) =>
      cle === 'withTiming'
        ? (...args: unknown[]) => {
            if (args[2] !== undefined) mockFins.push(args[2]);
            return cible.withTiming(...args);
          }
        : cible[cle],
  });
});

beforeEach(async () => {
  jest.useFakeTimers();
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

async function toucher(name: string | RegExp) {
  await fireEvent.press(screen.getByRole('button', { name }));
  await avancer();
}

function verifierFins() {
  expect(mockFins.length).toBeGreaterThan(0);
  for (const fin of mockFins) expect(fin).toHaveProperty('__workletHash');
}

it.each([
  ['Thème', /^Changer de thème/],
  ['À propos', /^À propos/],
])(
  'volet « %s » : la fin du glissement est un worklet, à l’aller et au retour',
  async (_, rangee) => {
    await render(<EcranDuMoment maintenant={maintenant} />, { wrapper: GestureHandlerRootView });
    await avancer(50);
    await toucher('Paramètres');
    mockFins.length = 0;
    await toucher(rangee);
    verifierFins();
    mockFins.length = 0;
    await toucher('Retour aux paramètres');
    verifierFins();
  },
  20000,
);
