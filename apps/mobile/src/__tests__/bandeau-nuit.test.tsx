import { getAnimatedStyle } from 'react-native-reanimated';
import { act, render, screen } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';

import { BandeauNuit } from '@/bandeaux/BandeauNuit';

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

type Style = { opacity?: number; transform?: Record<string, number | string>[] };
const style = (id: string): Style =>
  (getAnimatedStyle as unknown as (e: unknown) => Style)(
    screen.getByTestId(id, { includeHiddenElements: true }),
  );
const decalageX = (id: string): number =>
  Number(style(id).transform?.find((t) => 'translateX' in t)?.translateX ?? 0);
const opacite = (id: string): number => Number(style(id).opacity ?? 1);

describe('animations du bandeau de nuit', () => {
  it('se rend avec toutes ses pièces animées', async () => {
    await render(<BandeauNuit largeur={390} />);
    const present = (id: string) =>
      expect(screen.getByTestId(id, { includeHiddenElements: true })).toBeTruthy();
    for (let i = 0; i < 10; i++) present(`nuit-etoile-${i}`);
    for (let i = 0; i < 2; i++) present(`nuit-filante-${i}`);
    present('nuit-vol-trio');
    present('nuit-vol-seul');
    for (let i = 0; i < 3; i++) present(`nuit-aile-trio-${i}`);
    present('nuit-aile-seul-0');
    present('nuit-loup');
    present('nuit-loup-corps');
    for (let i = 0; i < 4; i++) present(`nuit-patte-${i}`);
    present('nuit-oeil');
  });

  it('les étoiles filantes sont invisibles avant leur délai, puis passent', async () => {
    await render(<BandeauNuit largeur={390} />);
    await avancer(1000);
    expect(opacite('nuit-filante-0')).toBe(0);
    expect(opacite('nuit-filante-1')).toBe(0);
    // Première filante : délai 2 s, puis 1,5 % de 11 s ≈ 0,17 s pour être visible.
    await avancer(1000 + 170);
    expect(opacite('nuit-filante-0')).toBeGreaterThan(0.8);
    // Passage terminé (8 % de 11 s = 0,88 s) : invisible de nouveau.
    await avancer(1500);
    expect(opacite('nuit-filante-0')).toBe(0);
  }, 60000);

  it('le trio démarre à 6 s de son vol et le loup à 5 s de sa marche', async () => {
    await render(<BandeauNuit largeur={390} />);
    await avancer(100);
    // Trio : phase 0,25 + 0,1 s ; −220 → 280 sur 72 % de 24 s, soit 17,28 s.
    const attenduTrio = -220 + 500 * (6.1 / 24 / 0.72);
    expect(decalageX('nuit-vol-trio')).toBeCloseTo(attenduTrio, 0);
    // Loup : 5,1 s ; 206 → −244 sur 62 % de 38 s, soit 23,56 s.
    const attenduLoup = 206 - 450 * (5.1 / 23.56);
    expect(decalageX('nuit-loup')).toBeCloseTo(attenduLoup, 0);
  }, 60000);

  it('les pattes opposées tournent en sens contraire', async () => {
    await render(<BandeauNuit largeur={390} />);
    await avancer(300);
    const degres = (id: string) =>
      parseFloat(String(style(id).transform?.find((t) => 'rotate' in t)?.rotate));
    expect(degres('nuit-patte-0')).toBeCloseTo(-degres('nuit-patte-1'), 0);
    expect(degres('nuit-patte-0')).not.toBeCloseTo(0, 0);
  }, 60000);

  it('se fige en arrière-plan et reprend au retour', async () => {
    let ecouteur: ((etat: AppStateStatus) => void) | undefined;
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, fn) => {
      ecouteur = fn;
      return { remove: jest.fn() };
    });
    await render(<BandeauNuit largeur={390} />);
    await avancer(1000);
    await act(async () => ecouteur?.('background'));
    await avancer(100);
    const fige = decalageX('nuit-vol-trio');
    await avancer(3000);
    expect(decalageX('nuit-vol-trio')).toBeCloseTo(fige, 5);
    await act(async () => ecouteur?.('active'));
    await avancer(2000);
    expect(decalageX('nuit-vol-trio')).toBeGreaterThan(fige + 10);
  }, 60000);

  it('animations réduites : rien ne bouge et aucune étoile filante n’est visible', async () => {
    mockAnimationsReduites = true;
    await render(<BandeauNuit largeur={390} />);
    await avancer(5000);
    expect(decalageX('nuit-vol-trio')).toBe(0);
    expect(decalageX('nuit-loup')).toBe(0);
    expect(style('nuit-etoile-0').transform).toBeUndefined();
    expect(opacite('nuit-filante-0')).toBe(0);
    expect(opacite('nuit-filante-1')).toBe(0);
  }, 60000);

  it('les rotations et échelles partent des bons points d’origine', async () => {
    await render(<BandeauNuit largeur={390} />);
    const origine = (id: string) =>
      screen.getByTestId(id, { includeHiddenElements: true }).props.style;
    const o = (id: string) => {
      const st = [origine(id)].flat(3).find((x) => x?.transformOrigin);
      return st?.transformOrigin;
    };
    expect(o('nuit-patte-0')).toEqual([4, 2, 0]);
    expect(o('nuit-aile-trio-0')).toEqual([9, 5, 0]);
    expect(o('nuit-etoile-0')).toEqual([4, 4, 0]);
    expect(o('nuit-etoile-8')).toEqual([7, 7, 0]);
  });

  it('suit la largeur affichée', async () => {
    await render(<BandeauNuit largeur={195} />);
    const st = [screen.getByTestId('nuit-etoile-0', { includeHiddenElements: true }).props.style]
      .flat(3)
      .find((x) => x?.width);
    expect(st.width).toBeCloseTo(4, 5);
    expect(st.left).toBeCloseTo((36 - 4) / 2, 5);
  });
});
