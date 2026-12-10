import { createContext, useContext } from 'react';

const LancementContext = createContext(true);

/** Fourni par `Lancement` : vrai une fois l'écran de lancement retiré. */
export const FournisseurLancement = LancementContext.Provider;

/** Les écrans qui s'animent à l'arrivée attendent que le lancement soit retiré. */
export function useLancementTermine(): boolean {
  return useContext(LancementContext);
}
