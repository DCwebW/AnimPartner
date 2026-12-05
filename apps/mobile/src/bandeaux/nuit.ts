// Données du bandeau de nuit, reprises de design/canvas/NuitAnimee.dc.html (bloc <style> pour les
// animations, SVG pour les positions). Sans React, testées à part.

import type { Etape } from './automne';

const E = (...paires: [number, number][]): readonly Etape[] => paires.map(([t, v]) => ({ t, v }));

// --- Étoiles (na-scintille, na-scintille-croix) ---------------------------------------------

/** Étapes de `na-scintille` (ease-in-out par segment), pour une étoile ronde. */
export const SCINTILLE = {
  opacite: E([0, 1], [0.4, 0.4], [0.7, 0.9], [1, 1]),
  x: E([0, 0], [0.4, 0.7], [0.7, -0.5], [1, 0]),
  y: E([0, 0], [0.4, -0.5], [0.7, 0.4], [1, 0]),
  echelle: E([0, 1], [0.4, 0.7], [0.7, 1.12], [1, 1]),
} as const;

/** Étapes de `na-scintille-croix`, pour les deux croix : rotation et échelle autour du centre. */
export const SCINTILLE_CROIX = {
  opacite: E([0, 0.95], [0.5, 0.45], [1, 0.95]),
  degres: E([0, 0], [0.5, 22], [1, 0]),
  echelle: E([0, 1], [0.5, 0.72], [1, 1]),
} as const;

export type Etoile = {
  /** Centre de l'étoile (de sa boîte englobante, pour les croix), en unités du viewBox. */
  x: number;
  y: number;
  forme: 'ronde' | 'croix';
  duree: number;
  /** Délai de la planche, négatif : l'animation est déjà commencée. */
  delai: number;
};

export const ETOILES: readonly Etoile[] = [
  { x: 36, y: 26, forme: 'ronde', duree: 3.1, delai: -0.4 },
  { x: 88, y: 16, forme: 'ronde', duree: 4.6, delai: -2.1 },
  { x: 132, y: 34, forme: 'ronde', duree: 3.8, delai: -1.2 },
  { x: 168, y: 14, forme: 'ronde', duree: 5.2, delai: -3.3 },
  { x: 212, y: 30, forme: 'ronde', duree: 2.9, delai: -1.7 },
  { x: 246, y: 12, forme: 'ronde', duree: 4.2, delai: -0.9 },
  { x: 268, y: 52, forme: 'ronde', duree: 5.6, delai: -2.8 },
  { x: 364, y: 22, forme: 'ronde', duree: 3.6, delai: -2.4 },
  { x: 108, y: 47.5, forme: 'croix', duree: 4.8, delai: -1.5 },
  { x: 192, y: 57, forme: 'croix', duree: 6.2, delai: -3.9 },
];

// --- Étoiles filantes (na-filante1, na-filante2) --------------------------------------------

export type Filante = {
  duree: number;
  /** Délai positif : le premier passage est retardé (sinon, invisible). */
  delai: number;
  /** Point de départ de la tête (translate de la planche). */
  x: number;
  y: number;
  /** Vecteur de la traînée, de la tête vers l'arrière. */
  traine: { x: number; y: number };
  rayon: number;
  epaisseur: number;
  /** Déplacement final du passage. */
  deplacement: { x: number; y: number };
  opacite: readonly Etape[];
  /** Avancement du déplacement (0 → 1), linéaire, puis maintenu. */
  progres: readonly Etape[];
};

export const FILANTES: readonly Filante[] = [
  {
    duree: 11,
    delai: 2,
    x: 236,
    y: 6,
    traine: { x: 40, y: -13 },
    rayon: 1.6,
    epaisseur: 1.6,
    deplacement: { x: -120, y: 38 },
    opacite: E([0, 0], [0.015, 1], [0.08, 0], [1, 0]),
    progres: E([0, 0], [0.08, 1], [1, 1]),
  },
  {
    duree: 17,
    delai: 7,
    x: 150,
    y: 8,
    traine: { x: 31, y: -14 },
    rayon: 1.4,
    epaisseur: 1.4,
    deplacement: { x: -90, y: 40 },
    opacite: E([0, 0], [0.01, 1], [0.06, 0], [1, 0]),
    progres: E([0, 0], [0.06, 1], [1, 1]),
  },
];

// --- Oiseaux (na-vol-*, na-ondule, na-aile) -------------------------------------------------

export type Vol = {
  duree: number;
  delai: number;
  /** Position de la traversée (translate), linéaire, maintenue après l'étape finale. */
  x: readonly Etape[];
  y: readonly Etape[];
};

export const VOL_TRIO: Vol = {
  duree: 24,
  delai: -6,
  x: E([0, -220], [0.72, 280], [1, 280]),
  y: E([0, 6], [0.72, -10], [1, -10]),
};

export const VOL_SEUL: Vol = {
  duree: 31,
  delai: -20,
  x: E([0, 200], [0.64, -260], [1, -260]),
  y: E([0, 4], [0.64, -6], [1, -6]),
};

/** `na-ondule` : translateY de 0 à −3 px, ease-in-out, en alternance (`duree` : un aller). */
export const AMPLITUDE_ONDULE = 3;
export const ONDULES = [
  { duree: 2.4, delai: 0 },
  { duree: 2.9, delai: -1 },
  { duree: 2.1, delai: -0.6 },
] as const;

/** `na-aile` : scaleY de 1 à −0,45 puis retour, autour du bas de l'aile. */
export const ETAPES_AILE: readonly Etape[] = E([0, 1], [0.5, -0.45], [1, 1]);

export type Oiseau = {
  /** Position de l'oiseau dans son groupe (translate), en unités du viewBox. */
  x: number;
  y: number;
  /** Indice dans `ONDULES`. */
  ondule: number;
  /** Battement : durée d'un cycle complet et délai. */
  aile: { duree: number; delai: number };
  /** Demi-envergure de l'aile et hauteur de sa courbe (pour la boîte du dessin). */
  demiEnvergure: number;
  trait: { largeur: number; opacite: number };
  chemin: string;
};

export type GroupeOiseaux = {
  vol: Vol;
  /** Origine du groupe (translate de la planche). */
  x: number;
  y: number;
  oiseaux: readonly Oiseau[];
  id: string;
};

export const GROUPES_OISEAUX: readonly GroupeOiseaux[] = [
  {
    id: 'trio',
    vol: VOL_TRIO,
    x: 150,
    y: 72,
    oiseaux: [
      {
        x: 0,
        y: 0,
        ondule: 0,
        aile: { duree: 0.64, delai: 0 },
        demiEnvergure: 7,
        trait: { largeur: 1.7, opacite: 1 },
        chemin: 'M-7 0Q-3.5-4.5 0 0Q3.5-4.5 7 0',
      },
      {
        x: -18,
        y: -8,
        ondule: 1,
        aile: { duree: 0.72, delai: -0.2 },
        demiEnvergure: 6,
        trait: { largeur: 1.5, opacite: 0.9 },
        chemin: 'M-6 0Q-3-4 0 0Q3-4 6 0',
      },
      {
        x: -15,
        y: 10,
        ondule: 2,
        aile: { duree: 0.58, delai: -0.35 },
        demiEnvergure: 5.5,
        trait: { largeur: 1.4, opacite: 0.85 },
        chemin: 'M-5.5 0Q-2.75-3.6 0 0Q2.75-3.6 5.5 0',
      },
    ],
  },
  {
    id: 'seul',
    vol: VOL_SEUL,
    x: 232,
    y: 40,
    oiseaux: [
      {
        x: 0,
        y: 0,
        ondule: 1,
        aile: { duree: 0.8, delai: -0.1 },
        demiEnvergure: 5,
        trait: { largeur: 1.3, opacite: 0.75 },
        chemin: 'M-5 0Q-2.5-3.4 0 0Q2.5-3.4 5 0',
      },
    ],
  },
];

// --- Loup (na-loup-*, na-patte, na-oeil) ----------------------------------------------------

/** Position du loup dans la planche : `translate(214 106)`. */
export const LOUP_POSITION = { x: 214, y: 106 };

/** `na-loup-marche` : translateX, linéaire, maintenu après 62 %. */
export const LOUP_MARCHE = {
  duree: 38,
  delai: -5,
  x: E([0, 206], [0.62, -244], [1, -244]),
};

/** `na-loup-pas` : translateY de 0 à −0,7 px, ease-in-out, en alternance. */
export const LOUP_PAS = { duree: 0.45, delai: 0, amplitude: 0.7 };

/** `na-patte` : rotation de 17° à −17°, ease-in-out, en alternance, autour du haut de la patte. */
export const LOUP_PATTE = { duree: 0.9, degres: 17 };

export type Patte = {
  /** Position relative au loup : x, haut et bas de la patte. */
  x: number;
  haut: number;
  bas: number;
  largeur: number;
  /** `na-patte-b` : délai de −0,9 s, donc en opposition de phase. */
  opposee: boolean;
};

export const PATTES: readonly Patte[] = [
  { x: -7.6, haut: -6.2, bas: 0.2, largeur: 1.7, opposee: false },
  { x: -5.4, haut: -6.2, bas: 0.2, largeur: 1.7, opposee: true },
  { x: 6.2, haut: -6, bas: 0.2, largeur: 1.8, opposee: true },
  { x: 8.4, haut: -6, bas: 0.2, largeur: 1.8, opposee: false },
];
export const DELAI_PATTE_OPPOSEE = -0.9;

/** `na-oeil` : clignement, linéaire, toutes les 4,5 s. */
export const LOUP_OEIL = {
  duree: 4.5,
  delai: 0,
  opacite: E([0, 0.8], [0.92, 0.8], [0.95, 0], [1, 0.8]),
};
