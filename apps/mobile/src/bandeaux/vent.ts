// Données du bandeau de beau temps, reprises de design/canvas/VentBeauTemps.dc.html (bloc
// <style> pour les animations). Sans React, testées à part.

import type { Etape } from './automne';

/** Longueur du tracé animé : `stroke-dashoffset` va de 700 à 0 (vt-rafale). */
export const LONGUEUR_RAFALE = 700;

export type Rafale = {
  /** Durée d'un passage, en secondes, linéaire. */
  duree: number;
  /** Délai de la planche : positif, le premier passage est retardé. */
  delai: number;
  /** `stroke-dasharray: 90 610`. */
  longueurTrait: number;
  longueurVide: number;
  trait: { largeur: number; opacite: number };
  /** Tracé de la courbe, en unités du viewBox. */
  chemin: string;
};

export const RAFALES: readonly Rafale[] = [
  {
    duree: 6,
    delai: 0,
    longueurTrait: 90,
    longueurVide: 610,
    trait: { largeur: 2.4, opacite: 0.8 },
    chemin:
      'M-50 58C20 44 80 42 124 50c22 4 30 18 18 24-12 6-20-4-10-14 12-12 58-16 118-10 60 6 110-4 190-12',
  },
  {
    duree: 7.5,
    delai: 1.8,
    longueurTrait: 90,
    longueurVide: 610,
    trait: { largeur: 2, opacite: 0.66 },
    chemin:
      'M-50 86C30 76 110 74 170 80c24 2 48-4 62-10 10-4 18 4 10 10-8 6-16-2-6-12 12-12 60-6 184-12',
  },
  {
    duree: 8.5,
    delai: 3.4,
    longueurTrait: 90,
    longueurVide: 610,
    trait: { largeur: 1.7, opacite: 0.55 },
    chemin:
      'M-50 98C40 90 120 94 200 90c34-2 56 6 70 10 9 3 16-5 8-10-8-5-15 3-5 11 10 8 60 2 217-6',
  },
];

/** Inclinaison `skewX` de l'herbe (vt-herbe), en degrés, ease-in-out entre les étapes. */
export const ETAPES_HERBE: readonly Etape[] = [
  { t: 0, v: 0 },
  { t: 0.18, v: -7 },
  { t: 0.32, v: -3 },
  { t: 0.48, v: -9 },
  { t: 0.66, v: -2.5 },
  { t: 0.82, v: 1.5 },
  { t: 1, v: 0 },
];
export const DEGRES_HERBE = { duree: 6, delai: 0 };
/** `transform-origin` de l'herbe, en unités du viewBox. */
export const ORIGINE_HERBE = { x: 195, y: 105 };

/** Dérive des nuages (vt-derive) : de 0 à `amplitude` px, ease-in-out, alternée. */
export const NUAGES_VENT = [
  { duree: 17, delai: 0, amplitude: 22 },
  { duree: 23, delai: 0, amplitude: 22 },
] as const;
