// Données du bandeau d'hiver, reprises de design/canvas/HiverNeige.dc.html (bloc <style> pour
// les animations, SVG pour les flocons). Sans React, testées à part.

export type Flocon = { x: number; y: number; r: number };

export type CoucheNeige = {
  /** Durée de la chute de `DISTANCE_CHUTE` (hv-chute), en secondes, linéaire. */
  chute: { duree: number; delai: number };
  /** Dérive latérale (hv-derive) : durée d'un aller de −5 à +5 px, ease-in-out, alternée. */
  derive: { duree: number; delai: number };
  /** Style des flocons, tel que dans la planche. */
  style: {
    fill: string;
    fillOpacity?: number;
    stroke?: string;
    strokeWidth?: number;
    strokeOpacity?: number;
  };
  flocons: readonly Flocon[];
};

/** Les flocons sont dupliqués à y − 200 : la chute de 200 px boucle sans saut. */
export const DISTANCE_CHUTE = 200;
/** Amplitude de la dérive : de −5 à +5. */
export const AMPLITUDE_DERIVE = 5;

export const COUCHES_NEIGE: readonly CoucheNeige[] = [
  {
    chute: { duree: 14, delai: 0 },
    derive: { duree: 6, delai: 0 },
    style: { fill: '#FFFFFF', fillOpacity: 0.75 },
    flocons: [
      { x: 12, y: 18, r: 1.1 },
      { x: 48, y: 64, r: 1 },
      { x: 83, y: 140, r: 1.2 },
      { x: 110, y: 30, r: 1 },
      { x: 141, y: 96, r: 1.1 },
      { x: 176, y: 170, r: 1 },
      { x: 205, y: 52, r: 1.2 },
      { x: 232, y: 122, r: 1 },
      { x: 262, y: 12, r: 1.1 },
      { x: 290, y: 84, r: 1 },
      { x: 318, y: 154, r: 1.2 },
      { x: 347, y: 40, r: 1 },
      { x: 372, y: 110, r: 1.1 },
      { x: 28, y: 182, r: 1 },
      { x: 156, y: 8, r: 1.2 },
      { x: 242, y: 190, r: 1 },
    ],
  },
  {
    chute: { duree: 9, delai: -3 },
    derive: { duree: 4.4, delai: -1 },
    style: { fill: '#FFFFFF', stroke: '#9FB3C2', strokeWidth: 0.5, strokeOpacity: 0.6 },
    flocons: [
      { x: 22, y: 48, r: 1.8 },
      { x: 66, y: 118, r: 1.6 },
      { x: 98, y: 190, r: 2 },
      { x: 130, y: 70, r: 1.7 },
      { x: 168, y: 138, r: 1.9 },
      { x: 198, y: 22, r: 1.6 },
      { x: 226, y: 92, r: 2 },
      { x: 258, y: 164, r: 1.7 },
      { x: 296, y: 46, r: 1.8 },
      { x: 330, y: 124, r: 1.6 },
      { x: 362, y: 184, r: 1.9 },
      { x: 380, y: 62, r: 1.7 },
    ],
  },
  {
    chute: { duree: 6, delai: -2 },
    derive: { duree: 3.4, delai: -0.7 },
    style: { fill: '#FFFFFF', stroke: '#8FA6B8', strokeWidth: 0.7, strokeOpacity: 0.7 },
    flocons: [
      { x: 40, y: 96, r: 2.7 },
      { x: 92, y: 22, r: 2.4 },
      { x: 150, y: 160, r: 3 },
      { x: 214, y: 64, r: 2.5 },
      { x: 270, y: 130, r: 2.8 },
      { x: 320, y: 14, r: 2.4 },
      { x: 358, y: 92, r: 2.9 },
      { x: 8, y: 150, r: 2.5 },
    ],
  },
];
