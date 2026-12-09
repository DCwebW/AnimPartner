import { getAnimatedStyle } from 'react-native-reanimated';
import { act, render, screen } from '@testing-library/react-native';

import { BandeauEpiphanie } from '@/bandeaux/BandeauEpiphanie';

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
  transform?: { translateY?: number; scale?: number; rotate?: string }[];
};
const styleDe = (id: string): Style =>
  (getAnimatedStyle as unknown as (e: unknown) => Style)(
    screen.getByTestId(id, { includeHiddenElements: true }),
  );

describe('animations du bandeau de l’Épiphanie', () => {
  it('la poussière dorée tombe, puis la chute boucle sans dépasser 200 px', async () => {
    await render(<BandeauEpiphanie largeur={390} />);
    const decalage = () => styleDe('epiphanie-poudre').transform?.[0]?.translateY ?? 0;
    await avancer(8000);
    expect(decalage()).toBeGreaterThan(80);
    expect(decalage()).toBeLessThan(120);
    await avancer(9000);
    expect(decalage()).toBeGreaterThanOrEqual(0);
    expect(decalage()).toBeLessThan(40);
  }, 60000);

  it('la galette pulse sans dépasser 1,03', async () => {
    await render(<BandeauEpiphanie largeur={390} />);
    await avancer(1500);
    const echelle = styleDe('epiphanie-galette').transform?.[0]?.scale ?? 1;
    expect(echelle).toBeGreaterThan(1);
    expect(echelle).toBeLessThanOrEqual(1.03);
  });

  it('les couronnes se balancent entre −7° et +7°', async () => {
    await render(<BandeauEpiphanie largeur={390} />);
    await avancer(1000);
    const t = styleDe('epiphanie-couronne-0').transform ?? [];
    const degres = parseFloat(String(t.find((x) => x.rotate)?.rotate));
    expect(Math.abs(degres)).toBeLessThanOrEqual(7);
    expect(degres).not.toBe(0);
  });

  it('les fumées apparaissent puis s’effacent', async () => {
    await render(<BandeauEpiphanie largeur={390} />);
    await avancer(1500);
    const opacite = styleDe('epiphanie-fumee-0').opacity ?? 0;
    expect(opacite).toBeGreaterThan(0);
    expect(opacite).toBeLessThanOrEqual(0.9);
  });

  it('les étoiles scintillent : opacité entre 0,25 et 1', async () => {
    await render(<BandeauEpiphanie largeur={390} />);
    await avancer(1000);
    const opacite = styleDe('epiphanie-etoile-0').opacity ?? 1;
    expect(opacite).toBeLessThan(1);
    expect(opacite).toBeGreaterThanOrEqual(0.25);
  });

  it('animations réduites : rien ne bouge', async () => {
    mockAnimationsReduites = true;
    await render(<BandeauEpiphanie largeur={390} />);
    await avancer(8000);
    expect(styleDe('epiphanie-poudre').transform?.[0]?.translateY ?? 0).toBe(0);
    expect(styleDe('epiphanie-galette').transform).toBeUndefined();
    expect(styleDe('epiphanie-couronne-0').transform).toBeUndefined();
  });
});
