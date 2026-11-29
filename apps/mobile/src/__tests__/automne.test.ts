import {
  CHUTES,
  easeInOut,
  FEUILLES,
  FLOTTANTES,
  NUAGES,
  TOURNOIEMENT,
  valeurEtapes,
} from '@/bandeaux/automne';
import { phaseDepart } from '@/bandeaux/noel';

describe('courbes de la planche AutomneLac', () => {
  it('ease-in-out : 0 au début, 1 à la fin, 0,5 au milieu, plus lent aux extrémités', () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.5)).toBeCloseTo(0.5, 3);
    expect(easeInOut(0.1)).toBeLessThan(0.1);
    expect(easeInOut(0.9)).toBeGreaterThan(0.9);
  });

  it('valeurEtapes interpole entre les étapes, en linéaire ou en ease-in-out', () => {
    const etapes = [
      { t: 0, v: 0 },
      { t: 0.5, v: 10 },
      { t: 1, v: 0 },
    ];
    expect(valeurEtapes(etapes, 0.25, 'lineaire')).toBeCloseTo(5);
    expect(valeurEtapes(etapes, 0.5, 'lineaire')).toBeCloseTo(10);
    expect(valeurEtapes(etapes, 0.75, 'lineaire')).toBeCloseTo(5);
    expect(valeurEtapes(etapes, 0.25, 'douce')).toBeCloseTo(5, 1); // milieu du segment
    expect(valeurEtapes(etapes, 0.125, 'douce')).toBeLessThan(2.5);
    expect(valeurEtapes(etapes, 1, 'lineaire')).toBe(0);
  });
});

describe('chute des feuilles', () => {
  it('chute courte : 64 px, fondu à 0 %, 6 %, 84 %, 100 %', () => {
    const c = CHUTES.courte;
    expect(valeurEtapes(c.y, 1, 'lineaire')).toBe(64);
    expect(valeurEtapes(c.opacite, 0, 'lineaire')).toBe(0);
    expect(valeurEtapes(c.opacite, 0.06, 'lineaire')).toBe(1);
    expect(valeurEtapes(c.opacite, 0.84, 'lineaire')).toBe(1);
    expect(valeurEtapes(c.opacite, 1, 'lineaire')).toBe(0);
  });

  it('chute longue : 90 px, fondu sortant à 86 %', () => {
    const c = CHUTES.longue;
    expect(valeurEtapes(c.y, 1, 'lineaire')).toBe(90);
    expect(valeurEtapes(c.opacite, 0.86, 'lineaire')).toBe(1);
    expect(valeurEtapes(c.opacite, 1, 'lineaire')).toBe(0);
  });

  it("envol : diagonale jusqu'à (162, 42) en passant par (78, 6) à 45 %", () => {
    const c = CHUTES.envol;
    expect(valeurEtapes(c.x!, 0.45, 'douce')).toBeCloseTo(78);
    expect(valeurEtapes(c.y, 0.45, 'douce')).toBeCloseTo(6);
    expect(valeurEtapes(c.x!, 1, 'douce')).toBeCloseTo(162);
    expect(valeurEtapes(c.y, 1, 'douce')).toBeCloseTo(42);
    expect(valeurEtapes(c.opacite, 0.05, 'douce')).toBeCloseTo(1);
    expect(valeurEtapes(c.opacite, 0.88, 'douce')).toBeCloseTo(1);
  });

  it('tournoiement : rotation −35, 0, 38, 0, −35 et scaleX 1, 0,35, 1, 0,4, 1', () => {
    expect(TOURNOIEMENT.rotation.map((e) => e.v)).toEqual([-35, 0, 38, 0, -35]);
    expect(TOURNOIEMENT.echelleX.map((e) => e.v)).toEqual([1, 0.35, 1, 0.4, 1]);
    expect(TOURNOIEMENT.rotation.map((e) => e.t)).toEqual([0, 0.25, 0.5, 0.75, 1]);
  });
});

describe('table des éléments animés', () => {
  it('11 feuilles qui tombent, avec les durées et délais de la planche', () => {
    expect(FEUILLES).toHaveLength(11);
    const c1 = FEUILLES[0]!;
    expect([c1.x, c1.y, c1.chute, c1.duree, c1.delai]).toEqual([30, 118, 'courte', 9, -1]);
    const c11 = FEUILLES[10]!;
    expect([c11.chute, c11.duree, c11.delai]).toEqual(['envol', 14, -3.5]);
    expect(FEUILLES.filter((f) => f.chute === 'longue')).toHaveLength(2);
    // Un délai de −1 s sur 9 s : phase de départ de 1/9.
    expect(phaseDepart(c1.delai, c1.duree)).toBeCloseTo(1 / 9);
  });

  it('balancement et tournoiement : variantes de la planche', () => {
    const c2 = FEUILLES[1]!;
    expect(c2.balance).toEqual({ duree: 1.7, delai: -0.8 });
    expect(c2.tourne).toEqual({ duree: 1.5, delai: -0.5 });
    const c3 = FEUILLES[2]!;
    expect(c3.balance).toEqual({ duree: 2.6, delai: -1.3 });
    expect(c3.tourne).toEqual({ duree: 2.4, delai: -1.1 });
    expect(FEUILLES[0]!.balance).toEqual({ duree: 2.2, delai: 0 });
    expect(FEUILLES[0]!.tourne).toEqual({ duree: 1.9, delai: 0 });
  });

  it('2 feuilles flottantes et 2 nuages', () => {
    expect(FLOTTANTES.map((f) => [f.duree, f.delai])).toEqual([
      [7, 0],
      [9, -4],
    ]);
    expect(NUAGES.map((n) => [n.duree, n.delai, n.distance])).toEqual([
      [19, 0, 18],
      [26, -8, 18],
    ]);
  });
});
