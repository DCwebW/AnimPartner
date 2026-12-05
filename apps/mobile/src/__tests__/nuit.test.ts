import { valeurEtapes } from '@/bandeaux/automne';
import { phaseDepart } from '@/bandeaux/noel';
import {
  ETAPES_AILE,
  ETOILES,
  FILANTES,
  GROUPES_OISEAUX,
  LOUP_MARCHE,
  LOUP_OEIL,
  LOUP_PAS,
  LOUP_PATTE,
  ONDULES,
  PATTES,
  SCINTILLE,
  SCINTILLE_CROIX,
  VOL_SEUL,
  VOL_TRIO,
} from '@/bandeaux/nuit';

describe('animations du bandeau de nuit (NuitAnimee)', () => {
  it('reprend les durées et délais des dix étoiles', () => {
    expect(ETOILES.map((e) => [e.duree, e.delai])).toEqual([
      [3.1, -0.4],
      [4.6, -2.1],
      [3.8, -1.2],
      [5.2, -3.3],
      [2.9, -1.7],
      [4.2, -0.9],
      [5.6, -2.8],
      [3.6, -2.4],
      [4.8, -1.5],
      [6.2, -3.9],
    ]);
    expect(ETOILES.filter((e) => e.forme === 'croix')).toHaveLength(2);
  });

  it('reprend les étapes du scintillement', () => {
    expect(SCINTILLE.opacite.map((e) => [e.t, e.v])).toEqual([
      [0, 1],
      [0.4, 0.4],
      [0.7, 0.9],
      [1, 1],
    ]);
    expect(valeurEtapes(SCINTILLE.echelle, 0.4, 'douce')).toBeCloseTo(0.7);
    expect(valeurEtapes(SCINTILLE.x, 0.7, 'douce')).toBeCloseTo(-0.5);
    expect(valeurEtapes(SCINTILLE_CROIX.degres, 0.5, 'douce')).toBeCloseTo(22);
    expect(valeurEtapes(SCINTILLE_CROIX.echelle, 0.5, 'douce')).toBeCloseTo(0.72);
  });

  it('reprend les deux étoiles filantes : rythmes, délais positifs, passages brefs', () => {
    expect(FILANTES.map((f) => [f.duree, f.delai])).toEqual([
      [11, 2],
      [17, 7],
    ]);
    expect(FILANTES.map((f) => f.deplacement)).toEqual([
      { x: -120, y: 38 },
      { x: -90, y: 40 },
    ]);
    // Visible pendant le passage, invisible le reste de la boucle.
    expect(valeurEtapes(FILANTES[0]!.opacite, 0.015, 'lineaire')).toBe(1);
    expect(valeurEtapes(FILANTES[0]!.opacite, 0.5, 'lineaire')).toBe(0);
    expect(valeurEtapes(FILANTES[1]!.opacite, 0.01, 'lineaire')).toBe(1);
    expect(valeurEtapes(FILANTES[1]!.opacite, 0.9, 'lineaire')).toBe(0);
    expect(valeurEtapes(FILANTES[0]!.progres, 0.08, 'lineaire')).toBe(1);
    expect(valeurEtapes(FILANTES[1]!.progres, 0.03, 'lineaire')).toBeCloseTo(0.5);
  });

  it('un délai positif retarde le premier passage, un délai négatif avance la phase', () => {
    expect(phaseDepart(FILANTES[0]!.delai, FILANTES[0]!.duree)).toBe(0);
    expect(phaseDepart(VOL_TRIO.delai, VOL_TRIO.duree)).toBeCloseTo(6 / 24);
    expect(phaseDepart(VOL_SEUL.delai, VOL_SEUL.duree)).toBeCloseTo(20 / 31);
    expect(phaseDepart(LOUP_MARCHE.delai, LOUP_MARCHE.duree)).toBeCloseTo(5 / 38);
  });

  it('reprend les traversées des oiseaux, maintenues après leur dernière étape', () => {
    expect([VOL_TRIO.duree, VOL_TRIO.delai]).toEqual([24, -6]);
    expect([VOL_SEUL.duree, VOL_SEUL.delai]).toEqual([31, -20]);
    expect(valeurEtapes(VOL_TRIO.x, 0, 'lineaire')).toBe(-220);
    expect(valeurEtapes(VOL_TRIO.x, 0.72, 'lineaire')).toBe(280);
    expect(valeurEtapes(VOL_TRIO.y, 0.9, 'lineaire')).toBe(-10);
    expect(valeurEtapes(VOL_SEUL.x, 0, 'lineaire')).toBe(200);
    expect(valeurEtapes(VOL_SEUL.x, 0.64, 'lineaire')).toBe(-260);
    expect(valeurEtapes(VOL_SEUL.y, 1, 'lineaire')).toBe(-6);
  });

  it('reprend l’ondulation (3 px) et le battement des ailes', () => {
    expect(ONDULES.map((o) => [o.duree, o.delai])).toEqual([
      [2.4, 0],
      [2.9, -1],
      [2.1, -0.6],
    ]);
    expect(valeurEtapes(ETAPES_AILE, 0.5, 'douce')).toBeCloseTo(-0.45);
    expect(valeurEtapes(ETAPES_AILE, 1, 'douce')).toBe(1);
    const ailes = GROUPES_OISEAUX.flatMap((g) =>
      g.oiseaux.map((o) => [o.aile.duree, o.aile.delai]),
    );
    expect(ailes).toEqual([
      [0.64, 0],
      [0.72, -0.2],
      [0.58, -0.35],
      [0.8, -0.1],
    ]);
    expect(GROUPES_OISEAUX.map((g) => g.oiseaux.length)).toEqual([3, 1]);
  });

  it('reprend la marche du loup, son pas, ses pattes et son œil', () => {
    expect([LOUP_MARCHE.duree, LOUP_MARCHE.delai]).toEqual([38, -5]);
    expect(valeurEtapes(LOUP_MARCHE.x, 0, 'lineaire')).toBe(206);
    expect(valeurEtapes(LOUP_MARCHE.x, 0.62, 'lineaire')).toBe(-244);
    expect(valeurEtapes(LOUP_MARCHE.x, 0.9, 'lineaire')).toBe(-244);
    expect(LOUP_PAS).toMatchObject({ duree: 0.45, amplitude: 0.7 });
    expect(LOUP_PATTE).toEqual({ duree: 0.9, degres: 17 });
    expect(PATTES.map((p) => p.opposee)).toEqual([false, true, true, false]);
    expect(valeurEtapes(LOUP_OEIL.opacite, 0.5, 'lineaire')).toBe(0.8);
    expect(valeurEtapes(LOUP_OEIL.opacite, 0.95, 'lineaire')).toBe(0);
    expect(LOUP_OEIL.duree).toBe(4.5);
  });
});
