import { getAnimatedStyle } from 'react-native-reanimated';
import { act, render, screen } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';

import { BandeauHiver } from '@/bandeaux/BandeauHiver';
import { easeInOut } from '@/bandeaux/automne';

let mockAnimationsReduites = false;
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  ...jest.requireActual('react-native-reanimated'),
  useReducedMotion: () => mockAnimationsReduites,
}));

beforeEach(() => {
  jest.useFakeTimers();
  mockAnimationsReduites = false;
});
afterEach(() => jest.useRealTimers());

const avancer = async (ms: number) => {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
};

type Style = { transform?: Record<string, number | string>[] };
const style = (id: string): Style =>
  (getAnimatedStyle as unknown as (e: unknown) => Style)(
    screen.getByTestId(id, { includeHiddenElements: true }),
  );
const decalageY = (id: string): number =>
  Number(style(id).transform?.find((t) => 'translateY' in t)?.translateY ?? 0);
const decalageX = (id: string): number =>
  Number(style(id).transform?.find((t) => 'translateX' in t)?.translateX ?? 0);

describe('animations du bandeau d’hiver', () => {
  it('se rend, avec ses trois couches de neige', async () => {
    await render(<BandeauHiver largeur={390} />);
    expect(screen.getByTestId('bandeau-hiver', { includeHiddenElements: true })).toBeTruthy();
    for (let i = 0; i < 3; i++) {
      expect(screen.getByTestId(`hiver-chute-${i}`, { includeHiddenElements: true })).toBeTruthy();
      expect(screen.getByTestId(`hiver-derive-${i}`, { includeHiddenElements: true })).toBeTruthy();
    }
  });

  it('les trois couches tombent à leur vitesse et dérivent', async () => {
    await render(<BandeauHiver largeur={390} />);
    await avancer(3000);
    // lointaine : 14 s, délai 0 ; moyenne : 9 s, −3 s ; proche : 6 s, −2 s.
    expect(decalageY('hiver-chute-0')).toBeCloseTo((3 / 14) * 200, 0);
    expect(decalageY('hiver-chute-1')).toBeCloseTo((6 / 9) * 200, 0);
    expect(decalageY('hiver-chute-2')).toBeCloseTo((5 / 6) * 200, 0);
    // dérive lointaine : 6 s, ease-in-out de −5 à +5, après 3 s.
    expect(decalageX('hiver-derive-0')).toBeCloseTo(-5 + 10 * easeInOut(0.5), 0);
    expect(decalageX('hiver-derive-2')).not.toBe(0);
  }, 60000);

  it('la chute boucle : après 14 s, la couche lointaine repart de zéro', async () => {
    await render(<BandeauHiver largeur={390} />);
    await avancer(14000 + 1400);
    expect(decalageY('hiver-chute-0')).toBeCloseTo(20, 0);
  }, 60000);

  it('se fige en arrière-plan et reprend au retour', async () => {
    let ecouteur: ((etat: AppStateStatus) => void) | undefined;
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, fn) => {
      ecouteur = fn;
      return { remove: jest.fn() };
    });
    await render(<BandeauHiver largeur={390} />);
    await avancer(1000);
    await act(async () => ecouteur?.('background'));
    await avancer(100);
    const fige = decalageY('hiver-chute-0');
    await avancer(3000);
    expect(decalageY('hiver-chute-0')).toBeCloseTo(fige, 5);
    await act(async () => ecouteur?.('active'));
    await avancer(2000);
    expect(decalageY('hiver-chute-0')).toBeGreaterThan(fige + 10);
    jest.restoreAllMocks();
  }, 60000);

  it('animations réduites : rien ne bouge', async () => {
    mockAnimationsReduites = true;
    await render(<BandeauHiver largeur={390} />);
    await avancer(5000);
    for (let i = 0; i < 3; i++) {
      expect(decalageY(`hiver-chute-${i}`)).toBe(0);
      expect(decalageX(`hiver-derive-${i}`)).toBe(0);
    }
  });
});
