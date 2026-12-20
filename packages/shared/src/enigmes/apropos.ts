import { enigmesAffichables } from './catalogue';
import type { Enigme } from './schema';

/** Le nombre d'énigmes que l'application peut afficher : les énigmes validées. */
export function compterEnigmes(enigmes: readonly Enigme[]): number {
  return enigmesAffichables(enigmes).length;
}

/** Ligne du volet « À propos » : « 20 énigmes au catalogue » (singulier pour 0 et 1). */
export function libelleCatalogue(n: number): string {
  return n >= 2 ? `${n} énigmes au catalogue` : `${n} énigme au catalogue`;
}
