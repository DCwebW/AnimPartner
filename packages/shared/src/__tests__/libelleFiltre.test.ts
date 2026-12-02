import { PALETTES } from '../themes/palettes';
import { libelleVoirEnigmes } from '../enigmes/filtrage';

describe('libellé du bouton de la feuille de filtres', () => {
  it('met au pluriel', () => expect(libelleVoirEnigmes(12, 7)).toBe('Voir 12 énigmes'));
  it('met au singulier pour 1', () => expect(libelleVoirEnigmes(1, 7)).toBe('Voir 1 énigme'));
  it('dit « les N » en tous âges', () =>
    expect(libelleVoirEnigmes(20, null)).toBe('Voir les 20 énigmes'));
  it('met « l’énigme » au singulier en tous âges', () =>
    expect(libelleVoirEnigmes(1, null)).toBe('Voir l’énigme'));
  it('annonce l’absence d’énigme pour 0', () => {
    expect(libelleVoirEnigmes(0, 3)).toBe('Aucune énigme à cet âge');
    expect(libelleVoirEnigmes(0, null)).toBe('Aucune énigme à cet âge');
  });
});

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

describe.each([
  ['beau temps', PALETTES.beauTemps],
  ['nuit', PALETTES.nuit],
  ['hiver', PALETTES.hiver],
  ['automne', PALETTES.automne],
])('contrastes de la feuille de filtres, thème %s (4,5:1 au moins)', (_theme, p) => {
  it.each([
    ['encre / recto', p.encre, p.recto],
    ['encre2 / recto', p.encre2, p.recto],
    ['lien / recto', p.lien, p.recto],
    ['encre / feuille', p.encre, p.feuille],
    ['bouton_texte / bouton', p.bouton_texte, p.bouton],
  ])('%s', (_nom, a, b) => {
    expect(rapport(a, b)).toBeGreaterThanOrEqual(4.5);
  });
});
