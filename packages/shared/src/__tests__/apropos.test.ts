import { CATALOGUE } from '../enigmes/catalogue';
import { compterEnigmes, libelleCatalogue } from '../enigmes/apropos';

describe('libellé du catalogue pour « À propos »', () => {
  it('met au singulier pour 1', () => expect(libelleCatalogue(1)).toBe('1 énigme au catalogue'));
  it('met au pluriel pour 20', () => expect(libelleCatalogue(20)).toBe('20 énigmes au catalogue'));
  it('met au singulier pour 0', () => expect(libelleCatalogue(0)).toBe('0 énigme au catalogue'));
});

describe('compte des énigmes', () => {
  it('ne compte que les énigmes validées', () => {
    const base = CATALOGUE[0]!;
    const liste = [base, { ...base, id: 'x', statut: 'draft' as const }];
    expect(compterEnigmes(liste)).toBe(1);
  });
  it('donne une valeur fixe sur un petit jeu de données', () => {
    const base = CATALOGUE[0]!;
    const liste = [
      { ...base, id: 'a', statut: 'validee' as const },
      { ...base, id: 'b', statut: 'validee' as const },
      { ...base, id: 'c', statut: 'validee' as const },
      { ...base, id: 'd', statut: 'draft' as const },
    ];
    expect(compterEnigmes(liste)).toBe(3);
    expect(compterEnigmes([])).toBe(0);
  });
});
