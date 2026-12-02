import { z } from 'zod';

import { AGE_COUVERT_MAX, AGE_COUVERT_MIN } from './controles';
import type { Enigme } from './schema';

/** Âge du plus jeune du groupe : un entier couvert par le catalogue, ou `null` (tous âges). */
export const AgeGroupeSchema = z
  .number()
  .int()
  .min(AGE_COUVERT_MIN)
  .max(AGE_COUVERT_MAX)
  .nullable();

export type AgeGroupe = z.infer<typeof AgeGroupeSchema>;

/** Les énigmes dont la tranche contient l'âge (bornes incluses), dans l'ordre d'origine. */
export function enigmesPourAge(enigmes: readonly Enigme[], age: number | null): Enigme[] {
  if (age === null) return [...enigmes];
  return enigmes.filter((e) => e.ageMin <= age && age <= e.ageMax);
}

/**
 * Libellé du bouton de la feuille de filtres : le nombre d'énigmes que donnerait le
 * brouillon. `n` vaut déjà le résultat de `enigmesPourAge` ; `age` est le brouillon.
 */
export function libelleVoirEnigmes(n: number, age: number | null): string {
  if (n <= 0) return 'Aucune énigme à cet âge';
  if (age === null) return n === 1 ? 'Voir l’énigme' : `Voir les ${n} énigmes`;
  return n === 1 ? 'Voir 1 énigme' : `Voir ${n} énigmes`;
}
