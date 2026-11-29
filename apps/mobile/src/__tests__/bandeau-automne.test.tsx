import { getAnimatedStyle } from 'react-native-reanimated';
import { act, render, screen } from '@testing-library/react-native';

import { BandeauAutomne } from '@/bandeaux/BandeauAutomne';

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
const decalageY = (id: string): number =>
  Number(style(id).transform?.find((t) => 'translateY' in t)?.translateY ?? 0);
const decalageX = (id: string): number =>
  Number(style(id).transform?.find((t) => 'translateX' in t)?.translateX ?? 0);

describe('animations du bandeau d’automne', () => {
  it('se rend, avec ses 11 feuilles, 2 flottantes et 2 nuages', async () => {
    await render(<BandeauAutomne largeur={390} />);
    expect(screen.getByTestId('bandeau-automne', { includeHiddenElements: true })).toBeTruthy();
    for (let i = 0; i < 11; i++) {
      expect(
        screen.getByTestId(`automne-chute-${i}`, { includeHiddenElements: true }),
      ).toBeTruthy();
    }
    expect(screen.getByTestId('automne-nuage-0', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByTestId('automne-flotte-1', { includeHiddenElements: true })).toBeTruthy();
  });

  it('les feuilles tombent, les nuages dérivent', async () => {
    await render(<BandeauAutomne largeur={390} />);
    await avancer(2000);
    // c1 : 9 s, délai −1 s ; après 2 s, 3/9 de la chute de 64 px.
    expect(decalageY('automne-chute-0')).toBeCloseTo((3 / 9) * 64, 0);
    // nuage 1 : 19 s, ease-in-out ; après 2 s il a avancé, sans dépasser 18 px.
    expect(decalageX('automne-nuage-0')).toBeGreaterThan(0);
    expect(decalageX('automne-nuage-0')).toBeLessThan(18);
  }, 60000);

  it('animations réduites : rien ne bouge', async () => {
    mockAnimationsReduites = true;
    await render(<BandeauAutomne largeur={390} />);
    await avancer(5000);
    expect(decalageY('automne-chute-0')).toBe(0);
    expect(decalageX('automne-nuage-0')).toBe(0);
    expect(style('automne-chute-0').opacity).toBeUndefined();
  });
});
