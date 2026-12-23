// Données et calculs purs du bandeau du Carnaval, repris de
// design/propositions/05-carnaval/bandeau.html (bloc <style> pour les animations, SVG pour
// les positions). Sans React, testés à part.

export type Etoile = { x: number; y: number; duree: number; delai: number };
export type Ballon = { x: number; y: number; duree: number; delai: number };
export type Serpentin = { x: number; y: number; duree: number; delai: number };
export type Confetti = {
  x: number;
  y: number;
  couleur: string;
  forme: 'rect' | 'rond';
  degres: number;
};

// `eb-scint` : 2,4 s ; `eb-s1` : 3,1 s, délai −1 s ; `eb-s2` : 2 s, délai −1,5 s. Aller-retour.
export const ETOILES: readonly Etoile[] = [
  { x: 20, y: 100, duree: 2.4, delai: 0 },
  { x: 170, y: 70, duree: 3.1, delai: -1 },
  { x: 300, y: 110, duree: 2, delai: -1.5 },
];

/** Scintillement : opacité 1 → 0,25 et échelle 1 → 0,6, autour du centre (`eb-scint`). */
export const SCINTILLEMENT = { opaciteFin: 0.25, echelleFin: 0.6 };

/** `eb-nuage` : 9 s, aller-retour de −14 px à +14 px ; départ du tracé en (40, 62). */
export const NUAGE = { x: 40, y: 62, duree: 9, derive: 14 };

/**
 * `eb-ballon` : aller-retour, `translateY(0) rotate(−3°)` → `translateY(−8 px) rotate(3°)` ;
 * `eb-b1` : 5,5 s, délai −2 s. Origine : le nœud du ballon (x, y), avant la remontée de 26 px.
 */
export const BALLONS: readonly Ballon[] = [
  { x: 70, y: 130, duree: 4.5, delai: 0 },
  { x: 112, y: 140, duree: 5.5, delai: -2 },
];
export const BALLON = { montee: 8, degres: 3 };

/** `eb-masque` : 6 s, 0° → −3° (25 %) → +3° (75 %) → 0°, autour de (195, 118). */
export const MASQUE = { x: 195, y: 118, duree: 6, degres: 3 };

/** `eb-serp` : aller-retour, rotation −4° → 4° et échelle verticale 1 → 0,94 ; `eb-r1` : 4,6 s, −1,8 s. */
export const SERPENTINS: readonly Serpentin[] = [
  { x: 318, y: 146, duree: 3.6, delai: 0 },
  { x: 352, y: 146, duree: 4.6, delai: -1.8 },
];
export const SERPENTIN = { degres: 4, echelleFin: 0.94 };

/** Chute des confettis : 200 px en 14 s, linéaire, en boucle (`eb-chute`). */
export const CONFETTIS = { distance: 200, duree: 14 };

/** Une couche de confettis ; la planche la répète à y − 200 pour que la chute boucle sans saut. */
export const CONFETTIS_COUCHE: readonly Confetti[] = [
  { x: 14, y: 30, couleur: '#E0457B', forme: 'rect', degres: 0 },
  { x: 60, y: 90, couleur: '#F2C14E', forme: 'rond', degres: 0 },
  { x: 104, y: 10, couleur: '#FFFFFF', forme: 'rect', degres: 74 },
  { x: 150, y: 150, couleur: '#3FA7A0', forme: 'rond', degres: 0 },
  { x: 196, y: 60, couleur: '#7B5CC4', forme: 'rect', degres: 58 },
  { x: 240, y: 120, couleur: '#FF9A3C', forme: 'rond', degres: 0 },
  { x: 284, y: 20, couleur: '#E0457B', forme: 'rect', degres: 42 },
  { x: 330, y: 80, couleur: '#F2C14E', forme: 'rond', degres: 0 },
  { x: 372, y: 140, couleur: '#FFFFFF', forme: 'rect', degres: 26 },
  { x: 120, y: 180, couleur: '#3FA7A0', forme: 'rond', degres: 0 },
  { x: 30, y: 160, couleur: '#7B5CC4', forme: 'rect', degres: 10 },
  { x: 310, y: 184, couleur: '#FF9A3C', forme: 'rond', degres: 0 },
  { x: 80, y: 50, couleur: '#E0457B', forme: 'rect', degres: 84 },
  { x: 220, y: 170, couleur: '#F2C14E', forme: 'rond', degres: 0 },
  { x: 350, y: 40, couleur: '#FFFFFF', forme: 'rect', degres: 68 },
  { x: 170, y: 110, couleur: '#3FA7A0', forme: 'rond', degres: 0 },
];

/** Avancement d'un intervalle `[debut, fin]` de la boucle, borné à 0–1. */
function dans(u: number, debut: number, fin: number): number {
  'worklet';
  return Math.min(1, Math.max(0, (u - debut) / (fin - debut)));
}

/** Angle du masque à l'avancement `u` : la courbe s'applique à chaque intervalle, comme en CSS. */
export function angleDeMasque(u: number, courbe: (v: number) => number): number {
  'worklet';
  if (u <= 0.25) return -MASQUE.degres * courbe(dans(u, 0, 0.25));
  if (u <= 0.75) return -MASQUE.degres + 2 * MASQUE.degres * courbe(dans(u, 0.25, 0.75));
  return MASQUE.degres * (1 - courbe(dans(u, 0.75, 1)));
}
