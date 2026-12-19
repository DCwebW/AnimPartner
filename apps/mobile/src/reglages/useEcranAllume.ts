import { useEffect, useSyncExternalStore } from 'react';

import { ecrireEcranAllume, lireEcranAllume } from './ecranAllume';

type Etat = { allume: boolean; charge: boolean };

// État partagé par tous les appels du hook : la feuille des paramètres et l'écran d'énigme
// voient le même réglage, un changement s'applique partout tout de suite.
let etat: Etat = { allume: false, charge: false };
let lectureLancee = false;
const ecouteurs = new Set<() => void>();

function publier(suivant: Etat) {
  etat = suivant;
  ecouteurs.forEach((ecouteur) => ecouteur());
}

function lancerLecture() {
  if (lectureLancee) return;
  lectureLancee = true;
  void lireEcranAllume().then((lu) => {
    // Un changement fait pendant la lecture prime sur la valeur lue.
    if (!etat.charge) publier({ allume: lu, charge: true });
  });
}

function changer(allume: boolean) {
  publier({ allume, charge: true });
  ecrireEcranAllume(allume).catch(() => {});
}

function abonner(ecouteur: () => void) {
  ecouteurs.add(ecouteur);
  return () => {
    ecouteurs.delete(ecouteur);
  };
}

/** Après l'effacement des données : écran en veille normale, sans toucher au stockage. */
export function remettreEcranAllumeParDefaut() {
  publier({ allume: false, charge: true });
}

/** Pour les tests : revient à l'état initial, avant toute lecture. */
export function reinitialiserEcranAllume() {
  etat = { allume: false, charge: false };
  lectureLancee = false;
}

/** Réglage « Garder l'écran allumé » : `charge` vaut false tant que la lecture n'est pas finie. */
export function useEcranAllume() {
  const courant = useSyncExternalStore(
    abonner,
    () => etat,
    () => etat,
  );
  useEffect(lancerLecture, []);
  return { allume: courant.allume, charge: courant.charge, changer };
}
