import { getAnimatedStyle } from 'react-native-reanimated';
import { act, render, screen } from '@testing-library/react-native';

import { BandeauChandeleur } from '@/bandeaux/BandeauChandeleur';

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
  transform?: { translateY?: number; translateX?: number; scale?: number; rotate?: string }[];
};
const styleDe = (id: string): Style =>
  (getAnimatedStyle as unknown as (e: unknown) => Style)(
    screen.getByTestId(id, { includeHiddenElements: true }),
  );

describe('animations du bandeau de la Chandeleur', () => {
  it('le sucre glace tombe, puis la chute boucle sans dépasser 200 px', async () => {
    await render(<BandeauChandeleur largeur={390} />);
    const decalage = () => styleDe('chandeleur-poudre').transform?.[0]?.translateY ?? 0;
    await avancer(8000);
    expect(decalage()).toBeGreaterThan(80);
    expect(decalage()).toBeLessThan(120);
    await avancer(9000);
    expect(decalage()).toBeGreaterThanOrEqual(0);
    expect(decalage()).toBeLessThan(40);
  }, 60000);

  it('la crêpe saute puis retombe, sans dépasser 46 px', async () => {
    await render(<BandeauChandeleur largeur={390} />);
    await avancer(1500);
    const t = styleDe('chandeleur-crepe').transform ?? [];
    const y = t.find((x) => x.translateY !== undefined)?.translateY ?? 0;
    expect(y).toBeLessThan(-5);
    expect(y).toBeGreaterThanOrEqual(-46);
  });

  it('les nuages dérivent de moins de 14 px', async () => {
    await render(<BandeauChandeleur largeur={390} />);
    await avancer(2000);
    const x = styleDe('chandeleur-nuage-0').transform?.[0]?.translateX ?? 0;
    expect(Math.abs(x)).toBeLessThanOrEqual(14);
    expect(x).not.toBe(0);
  });

  it('les vapeurs apparaissent puis s’effacent', async () => {
    await render(<BandeauChandeleur largeur={390} />);
    await avancer(1000);
    const opacite = styleDe('chandeleur-vapeur-0').opacity ?? 0;
    expect(opacite).toBeGreaterThan(0);
    expect(opacite).toBeLessThanOrEqual(0.9);
  });

  it('les étoiles scintillent entre 0,25 et 1', async () => {
    await render(<BandeauChandeleur largeur={390} />);
    await avancer(1500);
    const opacite = styleDe('chandeleur-etoile-0').opacity ?? 1;
    expect(opacite).toBeLessThan(1);
    expect(opacite).toBeGreaterThanOrEqual(0.25);
  });

  it('la poêle se balance dans la limite de 4°', async () => {
    await render(<BandeauChandeleur largeur={390} />);
    await avancer(600);
    const t = styleDe('chandeleur-poele').transform ?? [];
    const degres = parseFloat(String(t.find((x) => x.rotate)?.rotate));
    expect(degres).toBeLessThan(0);
    expect(degres).toBeGreaterThanOrEqual(-4);
  });

  it('animations réduites : rien ne bouge', async () => {
    mockAnimationsReduites = true;
    await render(<BandeauChandeleur largeur={390} />);
    await avancer(8000);
    expect(styleDe('chandeleur-poudre').transform?.[0]?.translateY ?? 0).toBe(0);
    expect(styleDe('chandeleur-crepe').transform).toBeUndefined();
    expect(styleDe('chandeleur-poele').transform).toBeUndefined();
    expect(styleDe('chandeleur-nuage-0').transform).toBeUndefined();
  });
});
