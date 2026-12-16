import {
  angleDePoele,
  CREPE,
  etatSaut,
  etatVapeur,
  ETOILES,
  NUAGES,
  POELE,
  POUDRE,
  POUDRE_COUCHE,
  SCINTILLEMENT,
  VAPEUR_DUREE,
  VAPEURS,
} from '@/bandeaux/chandeleur';

const lineaire = (u: number) => u;

describe('tables du bandeau de la Chandeleur (planche 04-chandeleur)', () => {
  it('reprend les 3 scintillements : 2,4 s, 3,1 s (−1 s) et 2 s (−1,5 s)', () => {
    expect(ETOILES.map((e) => [e.x, e.y, e.duree, e.delai])).toEqual([
      [20, 100, 2.4, 0],
      [170, 20, 3.1, -1],
      [300, 110, 2, -1.5],
    ]);
    expect(SCINTILLEMENT).toEqual({ opaciteFin: 0.25, echelleFin: 0.6 });
  });

  it('reprend les 2 nuages : ±14 px, 9 s et 12 s (−4 s)', () => {
    expect(NUAGES.map((n) => [n.x, n.duree, n.delai, n.derive])).toEqual([
      [40, 9, 0, 14],
      [235, 12, -4, 14],
    ]);
  });

  it('reprend les 3 vapeurs : 4 s, délais 0 / −1,3 / −2,6 s', () => {
    expect(VAPEUR_DUREE).toBe(4);
    expect(VAPEURS.map((v) => [v.x, v.y, v.delai])).toEqual([
      [96, 100, 0],
      [195, 88, -1.3],
      [284, 112, -2.6],
    ]);
  });

  it('reprend la poêle, la crêpe et le sucre glace', () => {
    expect(POELE).toEqual({ x: 96, y: 128, duree: 4, degres: -4 });
    expect(CREPE).toEqual({ x: 96, y: 118, duree: 4, hauteur: 46 });
    expect(POUDRE).toEqual({ distance: 200, duree: 16 });
    expect(POUDRE_COUCHE).toHaveLength(12);
  });
});

describe('etatVapeur', () => {
  it('part invisible, atteint 0,9 à 30 % et s’éteint en montant de 20 px', () => {
    expect(etatVapeur(0, lineaire)).toEqual({ opacite: 0, echelle: 0.7, decalage: -0 });
    expect(etatVapeur(0.3, lineaire).opacite).toBeCloseTo(0.9);
    const fin = etatVapeur(1, lineaire);
    expect(fin.opacite).toBeCloseTo(0);
    expect(fin.echelle).toBeCloseTo(1.3);
    expect(fin.decalage).toBeCloseTo(-20);
  });
});

describe('etatSaut', () => {
  it('monte de 46 px en tournant d’un demi-tour à 45 %, retombe à 90 % après un tour', () => {
    expect(etatSaut(0, lineaire).decalage).toBeCloseTo(0);
    expect(etatSaut(0, lineaire).degres).toBeCloseTo(0);
    const haut = etatSaut(0.45, lineaire);
    expect(haut.decalage).toBeCloseTo(-46);
    expect(haut.degres).toBeCloseTo(180);
    const bas = etatSaut(0.9, lineaire);
    expect(bas.decalage).toBeCloseTo(0);
    expect(bas.degres).toBeCloseTo(360);
  });

  it('attend la fin du cycle à plat, la crêpe retournée', () => {
    expect(etatSaut(0.95, lineaire)).toEqual({ decalage: 0, degres: 360 });
    expect(etatSaut(1, lineaire)).toEqual({ decalage: 0, degres: 360 });
  });
});

describe('angleDePoele', () => {
  it('penche de −4° à 20 %, revient à 0° à 45 % et reste droite ensuite', () => {
    expect(angleDePoele(0, lineaire)).toBeCloseTo(0);
    expect(angleDePoele(0.2, lineaire)).toBeCloseTo(-4);
    expect(angleDePoele(0.45, lineaire)).toBeCloseTo(0);
    expect(angleDePoele(0.8, lineaire)).toBe(0);
  });
});
