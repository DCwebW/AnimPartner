import { AGE_COUVERT_MAX, AGE_COUVERT_MIN } from '@animpartner/shared';

// Crayonné des pastilles d'âge, repris des tables fixes de la maquette : jamais d'aléatoire,
// le rendu est le même à chaque ouverture.

/** Rayons des coins (haut gauche, haut droit, bas droit, bas gauche), en pixels. */
const RAYONS = [
  [24, 20, 26, 22],
  [21, 25, 22, 26],
  [26, 22, 21, 24],
  [22, 26, 24, 20],
  [25, 21, 25, 23],
] as const;
const ANGLES = [-1.5, 1, -0.5, 1.5, -1] as const;

export const PASTILLES_PAR_LIGNE = 5;

export type Pastille = {
  age: number;
  rayons: readonly [number, number, number, number];
  angle: number;
};

/** Une pastille par âge couvert par le catalogue, de `AGE_COUVERT_MIN` à `AGE_COUVERT_MAX`. */
export function pastillesAge(): Pastille[] {
  const total = AGE_COUVERT_MAX - AGE_COUVERT_MIN + 1;
  return Array.from({ length: total }, (_, i) => {
    // Le décalage de 2 à chaque ligne évite que deux voisines, en ligne ou en colonne,
    // aient la même forme.
    const ligne = Math.floor(i / PASTILLES_PAR_LIGNE);
    const k = (i + ligne * 2) % RAYONS.length;
    return {
      age: AGE_COUVERT_MIN + i,
      rayons: RAYONS[k]!,
      angle: ANGLES[(i * 3) % ANGLES.length]!,
    };
  });
}

/** Libellé lu et affiché : « 7 ans », avec une espace insécable. */
export function libelleAge(age: number): string {
  return `${age} ans`;
}

/** Libellé de l'entonnoir, selon l'âge réglé. */
export function libelleEntonnoir(age: number | null): string {
  return age === null
    ? 'Filtrer par âge, tous âges'
    : `Filtrer par âge, plus jeune : ${libelleAge(age)}`;
}
