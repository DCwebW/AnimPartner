# Thème 03 — Épiphanie
labels: thème, priorité

## Objectif
Porter le thème de l'Épiphanie (galette des rois) dans l'app : bandeau animé et palette, affichés automatiquement du 4 au 12 janvier.

## Contexte
Design validé : `design/propositions/03-epiphanie/` (`bandeau.html`, `enigme.html`, `reponse.html`, `palette.json`). Fête laïque : galette, couronnes en papier, fanions, toits et fumées.

## Critères d'acceptation
- Le bandeau est porté en `react-native-svg`, avec ses animations en Reanimated (scintillement des étoiles, fumées des cheminées, balancement des couronnes, pulsation de la galette, chute de la poussière dorée), en transformations et opacité seulement.
- Avec la réduction des animations du système, le mouvement est remplacé par un fond fixe.
- La palette de `palette.json` est ajoutée aux thèmes ; contrastes 4,5:1 conservés.
- `themeDuMoment` renvoie l'Épiphanie du 4 au 12 janvier en mode automatique : la nuit garde son bandeau, la fête passe devant la saison.
- Le recto et le verso reprennent les maquettes (390 × 844).

## Tests attendus
- Tests unitaires de `themeDuMoment` : 3 janvier (Jour de l'an), 4 et 12 janvier (Épiphanie), 13 janvier (saison), nuit du 6 janvier (nuit).
- Rendu du bandeau sans erreur ; capture Expo Web 390 × 844 comparée aux maquettes.

## Hors périmètre
Choix manuel, autres fêtes. La vignette dans l'écran des paramètres suit l'issue de cet écran.

## À vérifier sur téléphone
- Fluidité des animations du bandeau.
- Réduction des animations activée dans le système.
- Lisibilité en plein soleil.

## Dépend de
#12 (thème appliqué à l'écran)
