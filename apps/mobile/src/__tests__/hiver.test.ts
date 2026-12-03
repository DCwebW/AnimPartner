import { AMPLITUDE_DERIVE, COUCHES_NEIGE, DISTANCE_CHUTE } from '@/bandeaux/hiver';

describe('neige du bandeau d’hiver (HiverNeige)', () => {
  it('reprend les durées et délais de la planche', () => {
    expect(DISTANCE_CHUTE).toBe(200);
    expect(AMPLITUDE_DERIVE).toBe(5);
    expect(COUCHES_NEIGE.map((c) => c.chute)).toEqual([
      { duree: 14, delai: 0 },
      { duree: 9, delai: -3 },
      { duree: 6, delai: -2 },
    ]);
    expect(COUCHES_NEIGE.map((c) => c.derive)).toEqual([
      { duree: 6, delai: 0 },
      { duree: 4.4, delai: -1 },
      { duree: 3.4, delai: -0.7 },
    ]);
  });

  it('garde le nombre de flocons de la planche : 16, 12 et 8', () => {
    expect(COUCHES_NEIGE.map((c) => c.flocons.length)).toEqual([16, 12, 8]);
  });

  it('la couche proche tombe plus vite que la lointaine', () => {
    const durees = COUCHES_NEIGE.map((c) => c.chute.duree);
    expect(durees).toEqual([...durees].sort((a, b) => b - a));
  });
});
