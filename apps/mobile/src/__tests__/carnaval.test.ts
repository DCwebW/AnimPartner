import {
  angleDeMasque,
  BALLONS,
  BALLON,
  CONFETTIS,
  CONFETTIS_COUCHE,
  ETOILES,
  MASQUE,
  NUAGE,
  SCINTILLEMENT,
  SERPENTINS,
  SERPENTIN,
} from '@/bandeaux/carnaval';

const lineaire = (u: number) => u;

describe('tables du bandeau du Carnaval (proposition 05-carnaval)', () => {
  it('reprend les 3 scintillements : 2,4 s, 3,1 s (−1 s) et 2 s (−1,5 s)', () => {
    expect(ETOILES.map((e) => [e.x, e.y, e.duree, e.delai])).toEqual([
      [20, 100, 2.4, 0],
      [170, 70, 3.1, -1],
      [300, 110, 2, -1.5],
    ]);
    expect(SCINTILLEMENT).toEqual({ opaciteFin: 0.25, echelleFin: 0.6 });
  });

  it('reprend le nuage (±14 px, 9 s)', () => {
    expect(NUAGE).toEqual({ x: 40, y: 62, duree: 9, derive: 14 });
  });

  it('reprend les 2 ballons : 4,5 s et 5,5 s (−2 s), −8 px, ±3°', () => {
    expect(BALLON).toEqual({ montee: 8, degres: 3 });
    expect(BALLONS.map((b) => [b.x, b.y, b.duree, b.delai])).toEqual([
      [70, 130, 4.5, 0],
      [112, 140, 5.5, -2],
    ]);
  });

  it('reprend le masque : 6 s, ±3°, autour de (195, 118)', () => {
    expect(MASQUE).toEqual({ x: 195, y: 118, duree: 6, degres: 3 });
  });

  it('reprend les 2 serpentins : 3,6 s et 4,6 s (−1,8 s), ±4°, échelle 0,94', () => {
    expect(SERPENTIN).toEqual({ degres: 4, echelleFin: 0.94 });
    expect(SERPENTINS.map((s) => [s.x, s.y, s.duree, s.delai])).toEqual([
      [318, 146, 3.6, 0],
      [352, 146, 4.6, -1.8],
    ]);
  });

  it('reprend la chute des confettis : 200 px en 14 s, 16 pièces par couche', () => {
    expect(CONFETTIS).toEqual({ distance: 200, duree: 14 });
    expect(CONFETTIS_COUCHE).toHaveLength(16);
    expect(CONFETTIS_COUCHE.filter((c) => c.forme === 'rond')).toHaveLength(8);
  });
});

describe('angleDeMasque', () => {
  it('oscille 0° → −3° (25 %) → +3° (75 %) → 0°', () => {
    expect(angleDeMasque(0, lineaire)).toBeCloseTo(0);
    expect(angleDeMasque(0.25, lineaire)).toBeCloseTo(-3);
    expect(angleDeMasque(0.5, lineaire)).toBeCloseTo(0);
    expect(angleDeMasque(0.75, lineaire)).toBeCloseTo(3);
    expect(angleDeMasque(1, lineaire)).toBeCloseTo(0);
  });
});
