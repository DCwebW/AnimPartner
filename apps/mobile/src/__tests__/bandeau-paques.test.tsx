import { getAnimatedStyle } from 'react-native-reanimated';
import { act, render, screen } from '@testing-library/react-native';

import { BandeauPaques } from '@/bandeaux/BandeauPaques';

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
    scaleX?: number;
    rotate?: string;
  }[];
};
const styleDe = (id: string): Style =>
  (getAnimatedStyle as unknown as (e: unknown) => Style)(
    screen.getByTestId(id, { includeHiddenElements: true }),
  );
const degres = (s: Style) =>
  parseFloat(String(s.transform?.find((x) => x.rotate)?.rotate ?? '0deg'));
const valeur = (s: Style, cle: 'translateX' | 'translateY' | 'scaleX') =>
  s.transform?.find((x) => x[cle] !== undefined)?.[cle] ?? 0;

describe('animations du bandeau de Pâques', () => {
  it('se rend avec ses couches', async () => {
    await render(<BandeauPaques largeur={390} />);
    expect(screen.getByTestId('bandeau-paques', { includeHiddenElements: true })).toBeTruthy();
  });

  it('les rayons tournent lentement (40 s le tour)', async () => {
    await render(<BandeauPaques largeur={390} />);
    await avancer(10000);
    expect(degres(styleDe('paques-rayons'))).toBeGreaterThan(80);
    expect(degres(styleDe('paques-rayons'))).toBeLessThan(100);
  });

  it('les pétales tombent, puis la chute boucle sans dépasser 200 px', async () => {
    await render(<BandeauPaques largeur={390} />);
    await avancer(8000);
    expect(valeur(styleDe('paques-petales'), 'translateY')).toBeGreaterThan(80);
    expect(valeur(styleDe('paques-petales'), 'translateY')).toBeLessThan(120);
    await avancer(9000);
    expect(valeur(styleDe('paques-petales'), 'translateY')).toBeLessThan(40);
  }, 60000);

  it('les œufs suspendus oscillent dans la limite de 5°', async () => {
    await render(<BandeauPaques largeur={390} />);
    await avancer(1500);
    const a = degres(styleDe('paques-pendule-0'));
    expect(a).not.toBe(0);
    expect(Math.abs(a)).toBeLessThanOrEqual(5);
  });

  it('les tulipes se balancent dans la limite de 3°', async () => {
    await render(<BandeauPaques largeur={390} />);
    await avancer(1500);
    const a = degres(styleDe('paques-tulipe-0'));
    expect(a).not.toBe(0);
    expect(Math.abs(a)).toBeLessThanOrEqual(3);
  });

  it('l’oreille du lapin reste au repos, puis bouge vers 80 % du cycle', async () => {
    await render(<BandeauPaques largeur={390} />);
    await avancer(1000);
    expect(degres(styleDe('paques-oreille'))).toBe(0);
    await avancer(4600); // 5,6 s sur 7 s : 80 %
    expect(degres(styleDe('paques-oreille'))).toBeLessThan(-5);
    expect(degres(styleDe('paques-oreille'))).toBeGreaterThanOrEqual(-10);
  });

  it('le papillon s’éloigne de moins de 16 px et bat des ailes', async () => {
    await render(<BandeauPaques largeur={390} />);
    await avancer(1600);
    const s = styleDe('paques-papillon');
    expect(valeur(s, 'translateX')).toBeLessThan(0);
    expect(valeur(s, 'translateX')).toBeGreaterThanOrEqual(-16);
    expect(valeur(s, 'scaleX')).toBeLessThan(1);
    expect(valeur(s, 'scaleX')).toBeGreaterThanOrEqual(0.55);
  });

  it('le nuage dérive de moins de 14 px', async () => {
    await render(<BandeauPaques largeur={390} />);
    await avancer(2000);
    const x = valeur(styleDe('paques-nuage'), 'translateX');
    expect(Math.abs(x)).toBeLessThanOrEqual(14);
    expect(x).not.toBe(0);
  });

  it('les étoiles scintillent entre 0,25 et 1', async () => {
    await render(<BandeauPaques largeur={390} />);
    await avancer(1500);
    const opacite = styleDe('paques-etoile-0').opacity ?? 1;
    expect(opacite).toBeLessThan(1);
    expect(opacite).toBeGreaterThanOrEqual(0.25);
  });

  it('animations réduites : rien ne bouge', async () => {
    mockAnimationsReduites = true;
    await render(<BandeauPaques largeur={390} />);
    await avancer(8000);
    for (const id of [
      'paques-rayons',
      'paques-petales',
      'paques-pendule-0',
      'paques-tulipe-0',
      'paques-oreille',
      'paques-papillon',
      'paques-nuage',
    ])
      expect(styleDe(id).transform).toBeUndefined();
    expect(styleDe('paques-etoile-0').opacity).toBeUndefined();
  });
});
