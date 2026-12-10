// Les trois jeux de l'écran d'accueil et le calendrier de leur apparition.

/**
 * Couleurs des boutons : elles désignent un jeu, pas un thème, et restent les mêmes de
 * jour, de nuit et en saison. Le blanc passe 4,5:1 sur les deux.
 */
export const COULEURS_JEUX = { bleu: '#2F62A8', rouge: '#C8432B' } as const;

/** Opacité d'un bouton désactivé, comme dans la maquette. */
export const OPACITE_DESACTIVE = 0.55;

/** Place du bouton dans la pile : Énigmes, Questions, En vrac. */
export type RangBouton = 0 | 1 | 2;

const DEPART_X = -60;
const DUREE_MS = 420;
const ECART_MS = 120;

export type CalendrierApparition = {
  /** Attente avant le départ du bouton. */
  delaiMs: number;
  dureeMs: number;
  /** Décalage horizontal de départ, vers la gauche. */
  departX: number;
  /** Opacité d'arrivée : 1 pour un bouton actif, celle du désactivé sinon. */
  opaciteFinale: number;
};

/** Les boutons apparaissent l'un après l'autre, chacun 120 ms après le précédent. */
export function calendrierApparition(rang: RangBouton, desactive: boolean): CalendrierApparition {
  return {
    delaiMs: rang * ECART_MS,
    dureeMs: DUREE_MS,
    departX: DEPART_X,
    opaciteFinale: desactive ? OPACITE_DESACTIVE : 1,
  };
}
