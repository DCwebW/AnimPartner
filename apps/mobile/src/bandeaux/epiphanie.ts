// Données et calculs purs du bandeau de l'Épiphanie, repris de
// design/propositions/03-epiphanie/bandeau.html (bloc <style> pour les animations, SVG pour
// les positions). Sans React, testés à part.

export type Etoile = { x: number; y: number; duree: number; delai: number };
export type Fumee = { x: number; y: number; delai: number };
export type Couronne = { x: number; y: number; duree: number; delai: number };
export type Confetti = { x: number; y: number; couleur: string; degres: number };

// `eb-scint` : 2,4 s ; `eb-s1` : 3,1 s, délai −1 s ; `eb-s2` : 2 s, délai −1,5 s. Aller-retour.
const S0 = { duree: 2.4, delai: 0 };
const S1 = { duree: 3.1, delai: -1 };
const S2 = { duree: 2, delai: -1.5 };

export const ETOILES: readonly Etoile[] = [
  { x: 40, y: 70, ...S0 },
  { x: 130, y: 44, ...S1 },
  { x: 220, y: 82, ...S2 },
  { x: 300, y: 34, ...S0 },
  { x: 365, y: 110, ...S1 },
];

/** Scintillement : opacité 1 → 0,25 et échelle 1 → 0,6, autour du centre (`eb-scint`). */
export const SCINTILLEMENT = { opaciteFin: 0.25, echelleFin: 0.6 };

/** `eb-fumee` : 5 s, ease-out, boucle simple ; `eb-m1` −1,7 s, `eb-m2` −3,3 s. */
export const FUMEE_DUREE = 5;
/** Origine : le pied de la cheminée (unités du viewBox 390 × 200). */
export const FUMEES: readonly Fumee[] = [
  { x: 92, y: 112, delai: 0 },
  { x: 289, y: 100, delai: -1.7 },
  { x: 376, y: 104, delai: -3.3 },
];

/** Montée de la fumée : 22 px, échelle 0,7 → 1,3 ; opacité 0 → 0,9 à 30 %, puis → 0. */
export const FUMEE = { montee: 22, echelleDebut: 0.7, echelleFin: 1.3, opacitePic: 0.9, pic: 0.3 };

/**
 * État de la fumée à l'avancement `u` (0 à 1). Comme en CSS, la courbe (de 0 à 1) s'applique à
 * chaque intervalle entre deux étapes : l'opacité en a deux (0 → 30 % → 100 %), le
 * mouvement un seul.
 */
export function etatFumee(
  u: number,
  courbe: (v: number) => number,
): { opacite: number; echelle: number; decalage: number } {
  'worklet';
  const v = courbe(u);
  const opacite =
    u <= FUMEE.pic
      ? FUMEE.opacitePic * courbe(u / FUMEE.pic)
      : FUMEE.opacitePic * (1 - courbe((u - FUMEE.pic) / (1 - FUMEE.pic)));
  return {
    opacite,
    echelle: FUMEE.echelleDebut + (FUMEE.echelleFin - FUMEE.echelleDebut) * v,
    decalage: -FUMEE.montee * v,
  };
}

// `eb-couronne` : 4 s ; `eb-c1` : 5 s, délai −1,3 s. Aller-retour.
export const COURONNES: readonly Couronne[] = [
  { x: 70, y: 84, duree: 4, delai: 0 },
  { x: 250, y: 66, duree: 5, delai: -1.3 },
];

/** Balancement des couronnes : de −7° à +7°, avec une montée de 6 px (`eb-balance`). */
export const BALANCE = { degres: 7, montee: 6 };

/** Pulsation de la galette : échelle 1 → 1,03, 3 s, autour de (195, 128) (`eb-pulse`). */
export const GALETTE = { x: 195, y: 128, duree: 3, delai: 0, echelleFin: 1.03 };

/** Chute de la poussière dorée : 200 px en 16 s, linéaire, en boucle (`eb-chute`). */
export const POUDRE = { distance: 200, duree: 16 };

const O = '#F2C14E';
const P = '#7A2F7F';
const C = '#FFFBE6';
/** Une couche de poussière ; la planche la répète à y − 200 pour que la chute boucle sans saut. */
export const POUDRE_COUCHE: readonly Confetti[] = [
  { x: 14, y: 30, couleur: O, degres: 23 },
  { x: 60, y: 90, couleur: P, degres: -5 },
  { x: 104, y: 10, couleur: C, degres: 3 },
  { x: 150, y: 150, couleur: O, degres: -25 },
  { x: 196, y: 60, couleur: P, degres: -3 },
  { x: 240, y: 120, couleur: C, degres: 5 },
  { x: 284, y: 20, couleur: O, degres: 13 },
  { x: 330, y: 80, couleur: P, degres: -15 },
  { x: 372, y: 140, couleur: C, degres: -21 },
  { x: 120, y: 180, couleur: O, degres: 15 },
  { x: 30, y: 160, couleur: P, degres: -15 },
  { x: 310, y: 184, couleur: C, degres: -5 },
];
