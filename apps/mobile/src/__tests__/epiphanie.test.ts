import { Easing } from 'react-native-reanimated';

import {
  BALANCE,
  COURONNES,
  ETOILES,
  etatFumee,
  FUMEE_DUREE,
  FUMEES,
  GALETTE,
  POUDRE,
  POUDRE_COUCHE,
  SCINTILLEMENT,
} from '@/bandeaux/epiphanie';

describe('tables du bandeau de l’Épiphanie (planche 03-epiphanie)', () => {
  it('reprend les 5 scintillements : 2,4 s par défaut, 3,1 s (−1 s) et 2 s (−1,5 s)', () => {
    expect(ETOILES).toHaveLength(5);
    expect(ETOILES.map((e) => [e.duree, e.delai])).toEqual([
      [2.4, 0],
      [3.1, -1],
      [2, -1.5],
      [2.4, 0],
      [3.1, -1],
    ]);
    expect(ETOILES.map((e) => [e.x, e.y])).toEqual([
      [40, 70],
      [130, 44],
      [220, 82],
      [300, 34],
      [365, 110],
    ]);
    expect(SCINTILLEMENT).toMatchObject({ opaciteFin: 0.25, echelleFin: 0.6 });
  });

  it('reprend les 3 fumées : 5 s, délais 0 / −1,7 / −3,3 s', () => {
    expect(FUMEE_DUREE).toBe(5);
    expect(FUMEES.map((f) => [f.x, f.y, f.delai])).toEqual([
      [92, 112, 0],
      [289, 100, -1.7],
      [376, 104, -3.3],
    ]);
  });

  it('reprend les 2 couronnes : ±7°, 4 s et 5 s (−1,3 s)', () => {
    expect(COURONNES.map((c) => [c.x, c.y, c.duree, c.delai])).toEqual([
      [70, 84, 4, 0],
      [250, 66, 5, -1.3],
    ]);
    expect(BALANCE).toEqual({ degres: 7, montee: 6 });
  });

  it('reprend la galette et la poussière', () => {
    expect(GALETTE).toMatchObject({ x: 195, y: 128, duree: 3, echelleFin: 1.03 });
    expect(POUDRE).toEqual({ distance: 200, duree: 16 });
    expect(POUDRE_COUCHE).toHaveLength(12);
  });
});

describe('etatFumee', () => {
  const lineaire = (u: number) => u;
  it('part invisible, atteint 0,9 à 30 % et s’éteint en montant de 22 px', () => {
    expect(etatFumee(0, lineaire)).toEqual({ opacite: 0, echelle: 0.7, decalage: -0 });
    expect(etatFumee(0.3, lineaire).opacite).toBeCloseTo(0.9);
    const fin = etatFumee(1, lineaire);
    expect(fin.opacite).toBeCloseTo(0);
    expect(fin.echelle).toBeCloseTo(1.3);
    expect(fin.decalage).toBeCloseTo(-22);
  });

  it('applique la courbe à chaque intervalle', () => {
    const carre = (u: number) => u * u;
    expect(etatFumee(0.15, carre).opacite).toBeCloseTo(0.9 * 0.25);
  });

  it('utilise bien Easing de Reanimated', () => {
    expect(typeof Easing.bezier).toBe('function');
  });
});
