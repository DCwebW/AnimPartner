import { valeurEtapes } from '@/bandeaux/automne';
import { DEGRES_HERBE, ETAPES_HERBE, NUAGES_VENT, RAFALES, ORIGINE_HERBE } from '@/bandeaux/vent';

describe('animations du bandeau de beau temps (VentBeauTemps)', () => {
  it('reprend les durées et délais des trois rafales', () => {
    expect(RAFALES.map((r) => [r.duree, r.delai])).toEqual([
      [6, 0],
      [7.5, 1.8],
      [8.5, 3.4],
    ]);
  });

  it('les rafales animent un tiret de 90 sur 610, de 700 à 0', () => {
    for (const r of RAFALES) {
      expect(r.longueurTrait).toBe(90);
      expect(r.longueurVide).toBe(610);
    }
  });

  it('reprend les étapes d’inclinaison de l’herbe', () => {
    expect(ETAPES_HERBE).toEqual([
      { t: 0, v: 0 },
      { t: 0.18, v: -7 },
      { t: 0.32, v: -3 },
      { t: 0.48, v: -9 },
      { t: 0.66, v: -2.5 },
      { t: 0.82, v: 1.5 },
      { t: 1, v: 0 },
    ]);
    expect(DEGRES_HERBE.duree).toBe(6);
    expect(ORIGINE_HERBE).toEqual({ x: 195, y: 105 });
  });

  it('l’inclinaison passe par les valeurs clés', () => {
    expect(valeurEtapes(ETAPES_HERBE, 0.48, 'douce')).toBeCloseTo(-9);
    expect(valeurEtapes(ETAPES_HERBE, 0.25, 'douce')).toBeLessThan(-3);
  });

  it('reprend la dérive des deux nuages : 22 px, 17 s et 23 s', () => {
    expect(NUAGES_VENT.map((n) => [n.duree, n.amplitude])).toEqual([
      [17, 22],
      [23, 22],
    ]);
  });
});
