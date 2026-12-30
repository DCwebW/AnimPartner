import {
  datePaques,
  dateMardiGras,
  estPaques,
  salutationDuMoment,
  themeDuMoment,
} from '../themes/themeDuMoment';

const d = (mois: number, jour: number, h = 12, min = 0) => new Date(2026, mois - 1, jour, h, min);

describe('themeDuMoment', () => {
  it('bascule à 20 h 00 et à 7 h 00', () => {
    expect(themeDuMoment(d(5, 10, 19, 59))).toBe('beauTemps');
    expect(themeDuMoment(d(5, 10, 20, 0))).toBe('nuit');
    expect(themeDuMoment(d(5, 10, 6, 59))).toBe('nuit');
    expect(themeDuMoment(d(5, 10, 7, 0))).toBe('beauTemps');
  });

  it('passe de l’automne à Noël le 1er décembre, puis au Jour de l’an le 27', () => {
    expect(themeDuMoment(d(11, 30))).toBe('automne');
    expect(themeDuMoment(d(12, 1))).toBe('noel');
    expect(themeDuMoment(d(12, 27))).toBe('jourAn');
  });

  it('passe de l’hiver au beau temps le 1er mars', () => {
    expect(themeDuMoment(d(2, 28))).toBe('hiver');
    expect(themeDuMoment(d(3, 1))).toBe('beauTemps');
  });

  it('couvre les saisons', () => {
    expect(themeDuMoment(d(1, 15))).toBe('hiver');
    expect(themeDuMoment(d(8, 15))).toBe('beauTemps');
    expect(themeDuMoment(d(9, 1))).toBe('automne');
  });

  it('donne la nuit en été, prioritaire sur la saison', () => {
    expect(themeDuMoment(d(7, 14, 23, 0))).toBe('nuit');
    expect(themeDuMoment(d(12, 15, 22, 0))).toBe('nuit');
  });
});

describe('Noël', () => {
  it('s’affiche du 1er au 26 décembre en journée', () => {
    expect(themeDuMoment(d(11, 30))).toBe('automne');
    expect(themeDuMoment(d(12, 1))).toBe('noel');
    expect(themeDuMoment(d(12, 26))).toBe('noel');
    expect(themeDuMoment(d(12, 27))).toBe('jourAn');
  });

  it('cède à la nuit : la nuit du 15 décembre garde son bandeau', () => {
    expect(themeDuMoment(d(12, 15, 22, 0))).toBe('nuit');
    expect(themeDuMoment(d(12, 15, 6, 59))).toBe('nuit');
    expect(themeDuMoment(d(12, 15, 7, 0))).toBe('noel');
  });

  it('ne change pas la salutation : « Bonjour » le jour, « Bonsoir » la nuit', () => {
    expect(salutationDuMoment(d(12, 15, 12))).toBe('Bonjour');
    expect(salutationDuMoment(d(12, 15, 22))).toBe('Bonsoir');
  });
});

describe('Jour de l’an', () => {
  it('s’affiche du 27 décembre au 3 janvier en journée', () => {
    expect(themeDuMoment(d(12, 26))).toBe('noel');
    expect(themeDuMoment(d(12, 27))).toBe('jourAn');
    expect(themeDuMoment(d(12, 31))).toBe('jourAn');
    expect(themeDuMoment(d(1, 1))).toBe('jourAn');
    expect(themeDuMoment(d(1, 3))).toBe('jourAn');
    expect(themeDuMoment(d(1, 3, 19, 59))).toBe('jourAn');
    expect(themeDuMoment(d(1, 4))).toBe('epiphanie');
  });

  it('cède à la nuit : la nuit du 31 décembre garde son bandeau', () => {
    expect(themeDuMoment(d(12, 31, 22, 0))).toBe('nuit');
    expect(themeDuMoment(d(1, 1, 6, 59))).toBe('nuit');
    expect(themeDuMoment(d(1, 1, 7, 0))).toBe('jourAn');
    expect(themeDuMoment(d(1, 3, 20, 0))).toBe('nuit');
  });

  it('ne change pas la salutation', () => {
    expect(salutationDuMoment(d(12, 31, 12))).toBe('Bonjour');
    expect(salutationDuMoment(d(12, 31, 22))).toBe('Bonsoir');
  });
});

describe('salutationDuMoment', () => {
  it('dit « Bonsoir » avec le thème nuit, « Bonjour » sinon', () => {
    expect(salutationDuMoment(d(7, 14, 23))).toBe('Bonsoir');
    expect(salutationDuMoment(d(7, 14, 12))).toBe('Bonjour');
    expect(salutationDuMoment(d(12, 15, 6, 30))).toBe('Bonsoir');
  });
});

describe('Épiphanie', () => {
  it('s’affiche du 4 au 12 janvier en journée', () => {
    expect(themeDuMoment(d(1, 3))).toBe('jourAn');
    expect(themeDuMoment(d(1, 4))).toBe('epiphanie');
    expect(themeDuMoment(d(1, 6))).toBe('epiphanie');
    expect(themeDuMoment(d(1, 12))).toBe('epiphanie');
    expect(themeDuMoment(d(1, 12, 19, 59))).toBe('epiphanie');
    expect(themeDuMoment(d(1, 13))).toBe('hiver');
  });

  it('cède à la nuit : la nuit du 6 janvier garde son bandeau', () => {
    expect(themeDuMoment(d(1, 6, 22, 0))).toBe('nuit');
    expect(themeDuMoment(d(1, 6, 6, 59))).toBe('nuit');
    expect(themeDuMoment(d(1, 6, 7, 0))).toBe('epiphanie');
  });

  it('ne change pas la salutation', () => {
    expect(salutationDuMoment(d(1, 6, 12))).toBe('Bonjour');
    expect(salutationDuMoment(d(1, 6, 22))).toBe('Bonsoir');
  });
});

describe('Chandeleur', () => {
  it('s’affiche du 28 janvier au 3 février en journée', () => {
    expect(themeDuMoment(d(1, 27))).toBe('hiver');
    expect(themeDuMoment(d(1, 28))).toBe('chandeleur');
    expect(themeDuMoment(d(2, 2))).toBe('chandeleur');
    expect(themeDuMoment(d(2, 3))).toBe('chandeleur');
    expect(themeDuMoment(d(2, 3, 19, 59))).toBe('chandeleur');
    expect(themeDuMoment(d(2, 4))).toBe('hiver');
  });

  it('cède à la nuit : la nuit du 2 février garde son bandeau', () => {
    expect(themeDuMoment(d(2, 2, 22, 0))).toBe('nuit');
    expect(themeDuMoment(d(2, 2, 6, 59))).toBe('nuit');
    expect(themeDuMoment(d(2, 2, 7, 0))).toBe('chandeleur');
  });

  it('ne change pas la salutation', () => {
    expect(salutationDuMoment(d(2, 2, 12))).toBe('Bonjour');
    expect(salutationDuMoment(d(2, 2, 22))).toBe('Bonsoir');
  });
});

describe('Mardi gras', () => {
  it('calcule Pâques', () => {
    expect(datePaques(2027)).toEqual(new Date(2027, 2, 28));
    expect(datePaques(2028)).toEqual(new Date(2028, 3, 16));
    expect(datePaques(2026)).toEqual(new Date(2026, 3, 5));
  });

  it('calcule Mardi gras : Pâques − 47 jours', () => {
    expect(dateMardiGras(2027)).toEqual(new Date(2027, 1, 9));
    expect(dateMardiGras(2028)).toEqual(new Date(2028, 1, 29));
    expect(dateMardiGras(2026)).toEqual(new Date(2026, 1, 17));
  });
});

describe('Pâques', () => {
  const j = (a: number, m: number, jour: number, h = 12, min = 0) =>
    new Date(a, m - 1, jour, h, min);

  it('2027 : du samedi 27 au lundi 29 mars inclus, en journée', () => {
    expect(themeDuMoment(j(2027, 3, 26))).toBe('beauTemps'); // vendredi : la saison
    expect(themeDuMoment(j(2027, 3, 27))).toBe('paques'); // samedi
    expect(themeDuMoment(j(2027, 3, 28))).toBe('paques'); // dimanche de Pâques
    expect(themeDuMoment(j(2027, 3, 29, 19, 59))).toBe('paques'); // lundi de Pâques
    expect(themeDuMoment(j(2027, 3, 30))).toBe('beauTemps'); // mardi
  });

  it('2028 : du 15 au 17 avril, Pâques le 16', () => {
    expect(themeDuMoment(j(2028, 4, 14))).toBe('beauTemps');
    expect(themeDuMoment(j(2028, 4, 15))).toBe('paques');
    expect(themeDuMoment(j(2028, 4, 17))).toBe('paques');
    expect(themeDuMoment(j(2028, 4, 18))).toBe('beauTemps');
  });

  it('cède à la nuit : la nuit garde son bandeau', () => {
    expect(themeDuMoment(j(2027, 3, 28, 22))).toBe('nuit');
    expect(themeDuMoment(j(2027, 3, 28, 6, 59))).toBe('nuit');
    expect(themeDuMoment(j(2027, 3, 28, 7))).toBe('paques');
  });

  it('estPaques : trois jours, à toute heure', () => {
    expect(estPaques(j(2027, 3, 27, 0, 0))).toBe(true);
    expect(estPaques(j(2027, 3, 29, 23, 59))).toBe(true);
    expect(estPaques(j(2027, 3, 26, 23, 59))).toBe(false);
    expect(estPaques(j(2027, 3, 30, 0, 0))).toBe(false);
  });

  it('ne change pas la salutation', () => {
    expect(salutationDuMoment(j(2027, 3, 28, 12))).toBe('Bonjour');
    expect(salutationDuMoment(j(2027, 3, 28, 22))).toBe('Bonsoir');
  });
});

describe('Carnaval', () => {
  const j = (a: number, m: number, jour: number, h = 12, min = 0) =>
    new Date(a, m - 1, jour, h, min);

  it('2027 : du 2 au 9 février inclus, en journée', () => {
    expect(themeDuMoment(j(2027, 2, 1))).toBe('chandeleur'); // la Chandeleur finit où Carnaval commence
    expect(themeDuMoment(j(2027, 2, 2))).toBe('carnaval');
    expect(themeDuMoment(j(2027, 2, 5))).toBe('carnaval');
    expect(themeDuMoment(j(2027, 2, 9, 19, 59))).toBe('carnaval');
    expect(themeDuMoment(j(2027, 2, 10))).toBe('hiver');
  });

  it('2028 : du 22 au 29 février, passe devant la saison', () => {
    expect(themeDuMoment(j(2028, 2, 21))).toBe('hiver');
    expect(themeDuMoment(j(2028, 2, 22))).toBe('carnaval');
    expect(themeDuMoment(j(2028, 2, 29))).toBe('carnaval');
    expect(themeDuMoment(j(2028, 3, 1))).toBe('beauTemps');
  });

  it('la Chandeleur garde le 2 et le 3 février quand Mardi gras est plus tard', () => {
    // 2026 : Mardi gras le 17 février, période du 10 au 17.
    expect(themeDuMoment(j(2026, 2, 3))).toBe('chandeleur');
    expect(themeDuMoment(j(2026, 2, 9))).toBe('hiver');
    expect(themeDuMoment(j(2026, 2, 10))).toBe('carnaval');
  });

  it('cède à la nuit : la nuit garde son bandeau', () => {
    expect(themeDuMoment(j(2027, 2, 5, 22))).toBe('nuit');
    expect(themeDuMoment(j(2027, 2, 5, 6, 59))).toBe('nuit');
    expect(themeDuMoment(j(2027, 2, 5, 7))).toBe('carnaval');
  });

  it('ne change pas la salutation', () => {
    expect(salutationDuMoment(j(2027, 2, 5, 12))).toBe('Bonjour');
    expect(salutationDuMoment(j(2027, 2, 5, 22))).toBe('Bonsoir');
  });
});
