import { THEMES_AU_CHOIX } from '../themes/modeTheme';
import { idOptionDuMode, nomDuMode, optionsTheme } from '../themes/optionsTheme';
import { PALETTES } from '../themes/palettes';

describe('optionsTheme', () => {
  it('donne Automatique, Un thème par jour, les fêtes, la nuit, puis les thèmes au choix', () => {
    expect(optionsTheme().map((o) => o.id)).toEqual([
      'automatique',
      'aleatoire',
      'noel',
      'jourAn',
      'epiphanie',
      'chandeleur',
      'carnaval',
      'paques',
      'nuit',
      'beauTemps',
      'hiver',
      'automne',
    ]);
  });

  it('couvre chaque palette une fois, avec un nom', () => {
    const fixes = optionsTheme().filter((o) => o.theme !== null);
    expect(fixes.map((o) => o.theme).sort()).toEqual(Object.keys(PALETTES).sort());
    for (const o of optionsTheme()) expect(o.nom.length).toBeGreaterThan(0);
  });

  it('associe chaque option au mode à appliquer', () => {
    const noel = optionsTheme().find((o) => o.id === 'noel');
    expect(noel?.mode).toEqual({ mode: 'fixe', theme: 'noel' });
    expect(optionsTheme()[0]?.mode).toEqual({ mode: 'automatique' });
    expect(optionsTheme()[1]?.mode).toEqual({ mode: 'aleatoire' });
  });

  it('suit THEMES_AU_CHOIX sans autre modification', () => {
    const copie = [...THEMES_AU_CHOIX];
    try {
      (THEMES_AU_CHOIX as unknown as string[]).push('chandeleur');
      const ids = optionsTheme().map((o) => o.id);
      expect(ids.slice(-1)).toEqual(['chandeleur']);
      expect(new Set(ids).size).toBe(ids.length);
    } finally {
      (THEMES_AU_CHOIX as unknown as string[]).splice(0, THEMES_AU_CHOIX.length, ...copie);
    }
  });
});

describe('idOptionDuMode et nomDuMode', () => {
  it('retrouvent l’option du mode', () => {
    expect(idOptionDuMode({ mode: 'automatique' })).toBe('automatique');
    expect(idOptionDuMode({ mode: 'aleatoire' })).toBe('aleatoire');
    expect(idOptionDuMode({ mode: 'fixe', theme: 'noel' })).toBe('noel');
    expect(nomDuMode({ mode: 'fixe', theme: 'noel' })).toBe('Noël');
    expect(nomDuMode({ mode: 'automatique' })).toBe('Automatique');
    expect(nomDuMode({ mode: 'aleatoire' })).toBe('Un thème par jour');
  });
});
