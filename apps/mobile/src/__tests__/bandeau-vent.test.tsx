import { getAnimatedStyle } from 'react-native-reanimated';
import { act, render, screen } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';

import { BandeauVent } from '@/bandeaux/BandeauVent';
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
const trouver = (id: string) => screen.getByTestId(id, { includeHiddenElements: true });
const style = (id: string): Style =>
  (getAnimatedStyle as unknown as (e: unknown) => Style)(trouver(id));
const decalageX = (id: string): number =>
  Number(style(id).transform?.find((t) => 'translateX' in t)?.translateX ?? 0);
const inclinaison = (id: string): number =>
  parseFloat(String(style(id).transform?.find((t) => 'skewX' in t)?.skewX ?? '0'));
// Le tracé des rafales est une prop animée (strokeDashoffset) : Reanimated ne l'expose pas dans
// l'arbre de test. Sa phase est vérifiée dans boucle.test.tsx ; ici, l'état fixe (prop de départ).
const decalageTrait = (id: string): number => Number(trouver(id).props.strokeDashoffset);

describe('animations du bandeau de beau temps', () => {
  it('se rend, avec ses trois rafales, son herbe et ses deux nuages', async () => {
    await render(<BandeauVent largeur={390} />);
    expect(trouver('bandeau-vent')).toBeTruthy();
    expect(trouver('vent-herbe')).toBeTruthy();
    expect(trouver('vent-nuage-0')).toBeTruthy();
    expect(trouver('vent-nuage-1')).toBeTruthy();
    for (let i = 0; i < 3; i++) expect(trouver(`vent-rafale-${i}`)).toBeTruthy();
  });

  it('les nuages dérivent de 22 px, en ease-in-out', async () => {
    await render(<BandeauVent largeur={390} />);
    await avancer(8500); // moitié de l’aller du premier nuage (17 s)
    expect(decalageX('vent-nuage-0')).toBeCloseTo(22 * easeInOut(0.5), 0);
    expect(decalageX('vent-nuage-1')).toBeGreaterThan(0);
  }, 60000);

  it('l’herbe ploie autour du point (195, 105)', async () => {
    await render(<BandeauVent largeur={390} />);
    expect(inclinaison('vent-herbe')).toBe(0);
    await avancer(6000 * 0.48);
    expect(inclinaison('vent-herbe')).toBeCloseTo(-9, 0);
    const origine = (getAnimatedStyle as unknown as (e: unknown) => { transformOrigin?: unknown })(
      trouver('vent-herbe'),
    ).transformOrigin;
    expect(origine).toEqual([195, 105, 0]); // × k, avec k = 1 à 390 px
  }, 60000);

  it('se fige en arrière-plan et reprend au retour', async () => {
    let ecouteur: ((etat: AppStateStatus) => void) | undefined;
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, fn) => {
      ecouteur = fn;
      return { remove: jest.fn() };
    });
    await render(<BandeauVent largeur={390} />);
    await avancer(2000);
    await act(async () => ecouteur?.('background'));
    await avancer(100);
    const fige = decalageX('vent-nuage-0');
    await avancer(3000);
    expect(decalageX('vent-nuage-0')).toBeCloseTo(fige, 5);
    await act(async () => ecouteur?.('active'));
    await avancer(3000);
    expect(decalageX('vent-nuage-0')).toBeGreaterThan(fige);
    jest.restoreAllMocks();
  }, 60000);

  it('animations réduites : rien ne bouge', async () => {
    mockAnimationsReduites = true;
    await render(<BandeauVent largeur={390} />);
    await avancer(8000);
    expect(decalageX('vent-nuage-0')).toBe(0);
    expect(decalageX('vent-nuage-1')).toBe(0);
    expect(inclinaison('vent-herbe')).toBe(0);
    for (let i = 0; i < 3; i++) expect(decalageTrait(`vent-rafale-${i}`)).toBe(700);
  });
});
