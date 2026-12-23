import { getAnimatedStyle } from 'react-native-reanimated';
import { act, render, screen } from '@testing-library/react-native';

import { BandeauCarnaval } from '@/bandeaux/BandeauCarnaval';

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

type Style = {
  opacity?: number;
  transform?: {
    translateY?: number;
    translateX?: number;
    scale?: number;
    scaleY?: number;
    rotate?: string;
  }[];
};
const styleDe = (id: string): Style =>
  (getAnimatedStyle as unknown as (e: unknown) => Style)(
    screen.getByTestId(id, { includeHiddenElements: true }),
  );
const degres = (s: Style) =>
  parseFloat(String(s.transform?.find((x) => x.rotate)?.rotate ?? '0deg'));

describe('animations du bandeau du Carnaval', () => {
  it('se rend avec ses couches', async () => {
    await render(<BandeauCarnaval largeur={390} />);
    expect(screen.getByTestId('bandeau-carnaval', { includeHiddenElements: true })).toBeTruthy();
  });

  it('les confettis tombent, puis la chute boucle sans dépasser 200 px', async () => {
    await render(<BandeauCarnaval largeur={390} />);
    const decalage = () => styleDe('carnaval-confettis').transform?.[0]?.translateY ?? 0;
    await avancer(7000);
    expect(decalage()).toBeGreaterThan(80);
    expect(decalage()).toBeLessThan(120);
    await avancer(8000);
    expect(decalage()).toBeGreaterThanOrEqual(0);
    expect(decalage()).toBeLessThan(40);
  }, 60000);

  it('les ballons flottent de moins de 8 px et penchent de moins de 3°', async () => {
    await render(<BandeauCarnaval largeur={390} />);
    await avancer(1500);
    const s = styleDe('carnaval-ballon-0');
    const y = s.transform?.find((x) => x.translateY !== undefined)?.translateY ?? 0;
    expect(y).toBeLessThan(0);
    expect(y).toBeGreaterThanOrEqual(-8);
    expect(Math.abs(degres(s))).toBeLessThanOrEqual(3);
  });

  it('le masque se balance dans la limite de 3°', async () => {
    await render(<BandeauCarnaval largeur={390} />);
    await avancer(1000);
    const a = degres(styleDe('carnaval-masque'));
    expect(a).toBeLessThan(0);
    expect(a).toBeGreaterThanOrEqual(-3);
  });

  it('les serpentins ondulent', async () => {
    await render(<BandeauCarnaval largeur={390} />);
    await avancer(1000);
    const s = styleDe('carnaval-serpentin-0');
    expect(Math.abs(degres(s))).toBeLessThanOrEqual(4);
    expect(degres(s)).not.toBe(0);
  });

  it('le nuage dérive de moins de 14 px', async () => {
    await render(<BandeauCarnaval largeur={390} />);
    await avancer(2000);
    const x = styleDe('carnaval-nuage').transform?.[0]?.translateX ?? 0;
    expect(Math.abs(x)).toBeLessThanOrEqual(14);
    expect(x).not.toBe(0);
  });

  it('les étoiles scintillent entre 0,25 et 1', async () => {
    await render(<BandeauCarnaval largeur={390} />);
    await avancer(1500);
    const opacite = styleDe('carnaval-etoile-0').opacity ?? 1;
    expect(opacite).toBeLessThan(1);
    expect(opacite).toBeGreaterThanOrEqual(0.25);
  });

  it('animations réduites : rien ne bouge', async () => {
    mockAnimationsReduites = true;
    await render(<BandeauCarnaval largeur={390} />);
    await avancer(8000);
    expect(styleDe('carnaval-confettis').transform?.[0]?.translateY ?? 0).toBe(0);
    for (const id of [
      'carnaval-ballon-0',
      'carnaval-masque',
      'carnaval-serpentin-0',
      'carnaval-nuage',
    ])
      expect(styleDe(id).transform).toBeUndefined();
  });
});
