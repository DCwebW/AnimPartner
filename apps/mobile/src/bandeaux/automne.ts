// Données et calculs purs du bandeau d'automne, repris de design/canvas/AutomneLac.dc.html
// (bloc <style> pour les animations, SVG pour les positions). Sans React, testés à part.

/** Une étape d'une animation CSS : `t` de 0 à 1 (le pourcentage de @keyframes), `v` la valeur. */
export type Etape = { t: number; v: number };
/** `lineaire` : `linear` ; `douce` : `ease-in-out`, appliquée à chaque segment entre deux étapes. */
export type Courbe = 'lineaire' | 'douce';

/** cubic-bezier(.42, 0, .58, 1), l'`ease-in-out` de la planche (CSS applique cette courbe par segment). */
export function easeInOut(x: number): number {
  'worklet';
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  // x(s) = 3(1−s)²s·0,42 + 3(1−s)s²·0,58 + s³ ; on cherche s tel que x(s) = x, par dichotomie.
  let bas = 0;
  let haut = 1;
  let s = x;
  for (let i = 0; i < 24; i++) {
    s = (bas + haut) / 2;
    const u = 1 - s;
    const abscisse = 3 * u * u * s * 0.42 + 3 * u * s * s * 0.58 + s * s * s;
    if (abscisse < x) bas = s;
    else haut = s;
  }
  const u = 1 - s;
  return 3 * u * s * s + s * s * s; // y(s) = 3(1−s)s²·1 + s³ (ordonnées 0, 0, 1, 1)
}

/** Valeur d'une propriété à l'avancement `u` (0 à 1), entre les étapes de la planche. */
export function valeurEtapes(etapes: readonly Etape[], u: number, courbe: Courbe): number {
  'worklet';
  const premiere = etapes[0]!;
  if (u <= premiere.t) return premiere.v;
  for (let i = 1; i < etapes.length; i++) {
    const a = etapes[i - 1]!;
    const b = etapes[i]!;
    if (u <= b.t) {
      const brut = (u - a.t) / (b.t - a.t);
      const f = courbe === 'douce' ? easeInOut(brut) : brut;
      return a.v + (b.v - a.v) * f;
    }
  }
  return etapes[etapes.length - 1]!.v;
}

export type Chute = {
  courbe: Courbe;
  /** Déplacement en unités du viewBox ; `x` absent : pas de déplacement horizontal. */
  x?: readonly Etape[];
  y: readonly Etape[];
  opacite: readonly Etape[];
};

/** `au-chute-courte`, `au-chute-longue` et `au-envol` : déplacement et fondu d'une feuille. */
export const CHUTES: Record<'courte' | 'longue' | 'envol', Chute> = {
  courte: {
    courbe: 'lineaire',
    y: [
      { t: 0, v: 0 },
      { t: 1, v: 64 },
    ],
    opacite: [
      { t: 0, v: 0 },
      { t: 0.06, v: 1 },
      { t: 0.84, v: 1 },
      { t: 1, v: 0 },
    ],
  },
  longue: {
    courbe: 'lineaire',
    y: [
      { t: 0, v: 0 },
      { t: 1, v: 90 },
    ],
    opacite: [
      { t: 0, v: 0 },
      { t: 0.06, v: 1 },
      { t: 0.86, v: 1 },
      { t: 1, v: 0 },
    ],
  },
  envol: {
    courbe: 'douce',
    x: [
      { t: 0, v: 0 },
      { t: 0.45, v: 78 },
      { t: 1, v: 162 },
    ],
    y: [
      { t: 0, v: 0 },
      { t: 0.45, v: 6 },
      { t: 1, v: 42 },
    ],
    opacite: [
      { t: 0, v: 0 },
      { t: 0.05, v: 1 },
      { t: 0.88, v: 1 },
      { t: 1, v: 0 },
    ],
  },
};

/** `au-tourne` : rotation (degrés) et `scaleX`, `ease-in-out` entre chaque étape, autour du centre. */
export const TOURNOIEMENT = {
  rotation: [
    { t: 0, v: -35 },
    { t: 0.25, v: 0 },
    { t: 0.5, v: 38 },
    { t: 0.75, v: 0 },
    { t: 1, v: -35 },
  ],
  echelleX: [
    { t: 0, v: 1 },
    { t: 0.25, v: 0.35 },
    { t: 0.5, v: 1 },
    { t: 0.75, v: 0.4 },
    { t: 1, v: 1 },
  ],
} as const satisfies Record<string, readonly Etape[]>;

/** `au-balance` : ±7 px, alterné, ease-in-out. */
export const BALANCE_PX = 7;

export type Rythme = { duree: number; delai: number };
export type FormeFeuille = 'erable' | 'simple';

export type Feuille = {
  /** Point d'attache de la feuille (unités du viewBox 390 × 200). */
  x: number;
  y: number;
  forme: FormeFeuille;
  couleur: string;
  chute: keyof typeof CHUTES;
  /** Durée d'une chute (s) et délai CSS (s, négatif = phase de départ). */
  duree: number;
  delai: number;
  balance: Rythme;
  tourne: Rythme;
};

// `au-balance` : 2,2 s ; `au-b2` : 1,7 s, délai −0,8 s ; `au-b3` : 2,6 s, délai −1,3 s.
const B1: Rythme = { duree: 2.2, delai: 0 };
const B2: Rythme = { duree: 1.7, delai: -0.8 };
const B3: Rythme = { duree: 2.6, delai: -1.3 };
// `au-tourne` : 1,9 s ; `au-t2` : 1,5 s, délai −0,5 s ; `au-t3` : 2,4 s, délai −1,1 s.
const T1: Rythme = { duree: 1.9, delai: 0 };
const T2: Rythme = { duree: 1.5, delai: -0.5 };
const T3: Rythme = { duree: 2.4, delai: -1.1 };

/** Les 11 feuilles qui tombent, `au-c1` à `au-c11`, dans l'ordre de la planche. */
export const FEUILLES: readonly Feuille[] = [
  {
    x: 30,
    y: 118,
    forme: 'erable',
    couleur: '#C8432B',
    chute: 'courte',
    duree: 9,
    delai: -1,
    balance: B1,
    tourne: T1,
  },
  {
    x: 70,
    y: 104,
    forme: 'erable',
    couleur: '#E0712A',
    chute: 'longue',
    duree: 11,
    delai: -4,
    balance: B2,
    tourne: T2,
  },
  {
    x: 52,
    y: 130,
    forme: 'simple',
    couleur: '#F2C230',
    chute: 'courte',
    duree: 8,
    delai: -6,
    balance: B3,
    tourne: T3,
  },
  {
    x: 86,
    y: 122,
    forme: 'erable',
    couleur: '#F0B232',
    chute: 'courte',
    duree: 10,
    delai: -2.5,
    balance: B2,
    tourne: T1,
  },
  {
    x: 318,
    y: 128,
    forme: 'erable',
    couleur: '#A8321E',
    chute: 'courte',
    duree: 9.5,
    delai: -3,
    balance: B3,
    tourne: T2,
  },
  {
    x: 350,
    y: 108,
    forme: 'simple',
    couleur: '#E0712A',
    chute: 'longue',
    duree: 12,
    delai: -7,
    balance: B1,
    tourne: T3,
  },
  {
    x: 372,
    y: 134,
    forme: 'erable',
    couleur: '#F2C230',
    chute: 'courte',
    duree: 8.5,
    delai: -5,
    balance: B2,
    tourne: T1,
  },
  {
    x: 336,
    y: 140,
    forme: 'simple',
    couleur: '#C8432B',
    chute: 'courte',
    duree: 10.5,
    delai: -8,
    balance: B3,
    tourne: T2,
  },
  {
    x: 116,
    y: 100,
    forme: 'simple',
    couleur: '#F2C230',
    chute: 'courte',
    duree: 9,
    delai: -2,
    balance: B2,
    tourne: T3,
  },
  {
    x: 136,
    y: 96,
    forme: 'erable',
    couleur: '#EBA032',
    chute: 'courte',
    duree: 11.5,
    delai: -6.5,
    balance: B1,
    tourne: T1,
  },
  {
    x: 88,
    y: 100,
    forme: 'erable',
    couleur: '#D24E2A',
    chute: 'envol',
    duree: 14,
    delai: -3.5,
    balance: B3,
    tourne: T2,
  },
];

export type Flottante = {
  x: number;
  y: number;
  duree: number;
  delai: number;
};

/** `au-flotte` : déplacement de −6 à +8 px et rotation de −8° à +10°, alternés, ease-in-out. */
export const FLOTTE = { xDebut: -6, xFin: 8, degresDebut: -8, degresFin: 10 };
/** Les deux feuilles qui dérivent sur l'anse : 7 s, puis `au-f2` : 9 s, délai −4 s. */
export const FLOTTANTES: readonly Flottante[] = [
  { x: 198, y: 142, duree: 7, delai: 0 },
  { x: 248, y: 146, duree: 9, delai: -4 },
];

/** `au-derive` : 18 px vers la droite, alterné ; 19 s, puis 26 s avec un délai de −8 s. */
export const NUAGES: readonly { duree: number; delai: number; distance: number }[] = [
  { duree: 19, delai: 0, distance: 18 },
  { duree: 26, delai: -8, distance: 18 },
];
