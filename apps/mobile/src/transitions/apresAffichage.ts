/**
 * Lance `action` une fois l'écran qui vient d'être monté affiché. Une animation démarrée plus
 * tôt s'écoule pendant que le téléphone dessine : on n'en voit que la fin. Deux images : la
 * première dessine, la seconde confirme que c'est fait. Rend une fonction d'annulation.
 */
export function apresAffichage(action: () => void): () => void {
  let image = requestAnimationFrame(() => {
    image = requestAnimationFrame(action);
  });
  return () => cancelAnimationFrame(image);
}
