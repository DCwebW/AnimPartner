import {
  COULEURS_JEUX,
  OPACITE_DESACTIVE,
  calendrierApparition,
  type RangBouton,
} from '../accueil/jeux';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function rapport(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
}

describe('couleurs des jeux', () => {
  it.each([
    ['bleu', COULEURS_JEUX.bleu],
    ['rouge', COULEURS_JEUX.rouge],
  ])('le blanc passe 4,5:1 sur le %s', (_nom, couleur) => {
    expect(rapport('#FFFFFF', couleur)).toBeGreaterThanOrEqual(4.5);
  });

  it('reprend le bleu et le rouge validés', () => {
    expect(COULEURS_JEUX).toEqual({ bleu: '#2F62A8', rouge: '#C8432B' });
  });
});

describe("calendrier de l'apparition", () => {
  it.each([
    [0, 0],
    [1, 120],
    [2, 240],
  ] as [RangBouton, number][])('le bouton de rang %i part après %i ms', (rang, delai) => {
    expect(calendrierApparition(rang, false).delaiMs).toBe(delai);
  });

  it('un bouton actif finit opaque, un bouton désactivé à 0,55', () => {
    expect(calendrierApparition(0, false).opaciteFinale).toBe(1);
    expect(calendrierApparition(1, true).opaciteFinale).toBe(OPACITE_DESACTIVE);
    expect(OPACITE_DESACTIVE).toBe(0.55);
  });

  it('glisse de 60 px en 420 ms', () => {
    const c = calendrierApparition(0, false);
    expect(c.departX).toBe(-60);
    expect(c.dureeMs).toBe(420);
  });
});
