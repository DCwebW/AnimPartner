// Données et calculs purs du bandeau de la Chandeleur, repris de
// design/propositions/04-chandeleur/bandeau.html (bloc <style> pour les animations, SVG pour
// les positions). Sans React, testés à part.

export type Etoile = { x: number; y: number; duree: number; delai: number };
export type Nuage = { x: number; duree: number; delai: number; derive: number };
export type Vapeur = { x: number; y: number; delai: number };
export type Grain = { x: number; y: number; couleur: string };

// `eb-scint` : 2,4 s ; `eb-s1` : 3,1 s, délai −1 s ; `eb-s2` : 2 s, délai −1,5 s. Aller-retour.
export const ETOILES: readonly Etoile[] = [
  { x: 20, y: 100, duree: 2.4, delai: 0 },
  { x: 170, y: 20, duree: 3.1, delai: -1 },
  { x: 300, y: 110, duree: 2, delai: -1.5 },
];

/** Scintillement : opacité 1 → 0,25 et échelle 1 → 0,6, autour du centre (`eb-scint`). */
export const SCINTILLEMENT = { opaciteFin: 0.25, echelleFin: 0.6 };

// `eb-nuage` : 9 s ; `eb-n1` : 12 s, délai −4 s. Aller-retour de −14 px à +14 px.
export const NUAGES: readonly Nuage[] = [
  { x: 40, duree: 9, delai: 0, derive: 14 },
  { x: 235, duree: 12, delai: -4, derive: 14 },
];

/** `eb-vapeur` : 4 s, ease-out, boucle simple ; `eb-v1` −1,3 s, `eb-v2` −2,6 s. */
export const VAPEUR_DUREE = 4;
/** Origine : le bas de la vapeur (unités du viewBox 390 × 200, après la remontée de 26 px). */
export const VAPEURS: readonly Vapeur[] = [
  { x: 96, y: 100, delai: 0 },
  { x: 195, y: 88, delai: -1.3 },
  { x: 284, y: 112, delai: -2.6 },
];

/** Montée de la vapeur : 20 px, échelle 0,7 → 1,3 ; opacité 0 → 0,9 à 30 %, puis → 0. */
const VAPEUR = { montee: 20, echelleDebut: 0.7, echelleFin: 1.3, opacitePic: 0.9, pic: 0.3 };

/**
 * État de la vapeur à l'avancement `u` (0 à 1). Comme en CSS, la courbe s'applique à chaque
 * intervalle entre deux étapes : l'opacité en a deux (0 → 30 % → 100 %), le mouvement un seul.
 */
export function etatVapeur(
  u: number,
  courbe: (v: number) => number,
): { opacite: number; echelle: number; decalage: number } {
  'worklet';
  const v = courbe(u);
  const opacite =
    u <= VAPEUR.pic
      ? VAPEUR.opacitePic * courbe(u / VAPEUR.pic)
      : VAPEUR.opacitePic * (1 - courbe((u - VAPEUR.pic) / (1 - VAPEUR.pic)));
  return {
    opacite,
    echelle: VAPEUR.echelleDebut + (VAPEUR.echelleFin - VAPEUR.echelleDebut) * v,
    decalage: -VAPEUR.montee * v,
  };
}

/** Poêle : balancement de 4 s autour de (96, 128), −4° à 20 % (`eb-poele`). */
export const POELE = { x: 96, y: 128, duree: 4, degres: -4 };

/** Crêpe : saut de 4 s autour de (96, 118), 46 px de haut, un tour complet (`eb-saut`). */
export const CREPE = { x: 96, y: 118, duree: 4, hauteur: 46 };

/** Avancement d'un intervalle `[debut, fin]` de la boucle, borné à 0–1. */
function dans(u: number, debut: number, fin: number): number {
  'worklet';
  return Math.min(1, Math.max(0, (u - debut) / (fin - debut)));
}

/**
 * Saut de la crêpe à l'avancement `u` : 0 → 45 % elle monte de 46 px en tournant de 180°,
 * 45 → 90 % elle retombe après 360°, puis elle attend à plat jusqu'à la fin du cycle.
 */
export function etatSaut(
  u: number,
  courbe: (v: number) => number,
): { decalage: number; degres: number } {
  'worklet';
  if (u <= 0.45) {
    const v = courbe(dans(u, 0, 0.45));
    return { decalage: -CREPE.hauteur * v, degres: 180 * v };
  }
  if (u <= 0.9) {
    const v = courbe(dans(u, 0.45, 0.9));
    return { decalage: -CREPE.hauteur * (1 - v), degres: 180 + 180 * v };
  }
  return { decalage: 0, degres: 360 };
}

/** Angle de la poêle à l'avancement `u` : 0° → −4° (20 %) → 0° (45 %), puis droite. */
export function angleDePoele(u: number, courbe: (v: number) => number): number {
  'worklet';
  if (u <= 0.2) return POELE.degres * courbe(dans(u, 0, 0.2));
  if (u <= 0.45) return POELE.degres * (1 - courbe(dans(u, 0.2, 0.45)));
  return 0;
}

/** Chute du sucre glace : 200 px en 16 s, linéaire, en boucle (`eb-chute`). */
export const POUDRE = { distance: 200, duree: 16 };

const B = '#FFFFFF';
const O = '#F2C14E';
const C = '#FFFBE6';
/** Une couche de grains ; la planche la répète à y − 200 pour que la chute boucle sans saut. */
export const POUDRE_COUCHE: readonly Grain[] = [
  { x: 14, y: 30, couleur: B },
  { x: 60, y: 90, couleur: O },
  { x: 104, y: 10, couleur: C },
  { x: 150, y: 150, couleur: B },
  { x: 196, y: 60, couleur: O },
  { x: 240, y: 120, couleur: C },
  { x: 284, y: 20, couleur: B },
  { x: 330, y: 80, couleur: O },
  { x: 372, y: 140, couleur: C },
  { x: 120, y: 180, couleur: B },
  { x: 30, y: 160, couleur: O },
  { x: 310, y: 184, couleur: C },
];
