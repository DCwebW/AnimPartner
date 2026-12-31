// Données et calculs purs du bandeau de Pâques, repris de
// design/propositions/06-paques/bandeau.html (bloc <style> pour les animations, SVG pour
// les positions). Sans React, testés à part.

/** Boîte d'une pièce animée dans le viewBox 390 × 200, et origine de ses rotations (dans la boîte). */
export type Boite = { x: number; y: number; l: number; h: number; origine: [number, number] };

/** `ebp-scint` : 2,4 s ; `ebp-s1` : 3,1 s, délai −1 s ; aller-retour. */
export const ETOILES: readonly { x: number; y: number; duree: number; delai: number }[] = [
  { x: 20, y: 90, duree: 2.4, delai: 0 },
  { x: 290, y: 100, duree: 3.1, delai: -1 },
];
/** Scintillement : opacité 1 → 0,25 et échelle 1 → 0,6, autour du centre. */
export const SCINTILLEMENT = { opaciteFin: 0.25, echelleFin: 0.6 };

/** `ebp-rayons` : un tour en 40 s, linéaire, autour du soleil (335, 60). */
export const RAYONS = {
  duree: 40,
  boite: { x: 301, y: 26, l: 68, h: 68, origine: [34, 34] } as Boite,
};

/** `ebp-nuage` : 9 s, aller-retour de −14 px à +14 px. */
export const NUAGE = {
  duree: 9,
  derive: 14,
  boite: { x: 140, y: 56, l: 110, h: 48, origine: [55, 24] } as Boite,
};

/** `ebp-papillon` : 3,2 s, aller-retour ; décalage de (−16, −8) px et échelle horizontale 1 → 0,55. */
export const PAPILLON = {
  duree: 3.2,
  decalage: { x: -16, y: -8 },
  echelleFin: 0.55,
  boite: { x: 38, y: 92, l: 44, h: 32, origine: [22, 18] } as Boite,
};

/** `ebp-oreille` : 7 s ; 0° jusqu'à 70 %, −10° à 80 %, +4° à 90 %, 0° à 100 %. Origine (257, 103). */
export const OREILLE = {
  duree: 7,
  boite: { x: 250, y: 56, l: 30, h: 52, origine: [7, 47] } as Boite,
};

/** `ebp-pendule` : −5° → 5°, 4 s ; `ebp-p1` : 5,2 s, délai −2 s. Origine : le point d'attache. */
export const PENDULES: readonly { x: number; y: number; duree: number; delai: number }[] = [
  { x: 40, y: 8, duree: 4, delai: 0 },
  { x: 110, y: 12, duree: 5.2, delai: -2 },
  { x: 180, y: 8, duree: 5.2, delai: -2 },
  { x: 250, y: 12, duree: 5.2, delai: -2 },
  { x: 288, y: 8, duree: 4, delai: 0 },
];
export const PENDULE = { degres: 5, hauteur: 80, demiLargeur: 24 };

/** `ebp-tulipe` : −3° → 3°, 4,4 s ; `ebp-t1` : 5,6 s, délai −1,7 s. Origine : le pied de la tige. */
export const TULIPES: readonly { x: number; y: number; duree: number; delai: number }[] = [
  { x: 30, y: 170, duree: 4.4, delai: 0 },
  { x: 62, y: 176, duree: 5.6, delai: -1.7 },
  { x: 330, y: 172, duree: 4.4, delai: 0 },
  { x: 362, y: 178, duree: 5.6, delai: -1.7 },
];
export const TULIPE = { degres: 3, hauteur: 62, demiLargeur: 24, montee: 60 };

/** Chute des pétales : 200 px en 16 s, linéaire, en boucle (`ebp-chute`). */
export const PETALES = { distance: 200, duree: 16 };

/** Avancement d'un intervalle `[debut, fin]` de la boucle, borné à 0–1. */
function dans(u: number, debut: number, fin: number): number {
  'worklet';
  return Math.min(1, Math.max(0, (u - debut) / (fin - debut)));
}

/**
 * Angle de l'oreille à l'avancement `u` : la courbe s'applique à chaque intervalle entre deux
 * images clés, comme en CSS.
 */
export function angleOreille(u: number, courbe: (v: number) => number): number {
  'worklet';
  if (u <= 0.7) return 0;
  if (u <= 0.8) return -10 * courbe(dans(u, 0.7, 0.8));
  if (u <= 0.9) return -10 + 14 * courbe(dans(u, 0.8, 0.9));
  return 4 * (1 - courbe(dans(u, 0.9, 1)));
}
