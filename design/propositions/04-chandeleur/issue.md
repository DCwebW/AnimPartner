# Thème 04 — Chandeleur
labels: thème, priorité

## Objectif
Porter le thème de la Chandeleur (crêpes) dans l'app : bandeau animé et palette, affichés automatiquement du 28 janvier au 3 février.

## Contexte
Design validé : `design/propositions/04-chandeleur/` (`bandeau.html`, `enigme.html`, `reponse.html`, `palette.json`). Fête laïque : crêpes, poêle, citron, sucrier, fanions.

## Critères d'acceptation
- Le bandeau est porté en `react-native-svg`, avec ses animations en Reanimated (scintillement des étoiles, dérive des nuages, vapeurs, saut de la crêpe, balancement de la poêle, chute du sucre glace), en transformations et opacité seulement.
- Avec la réduction des animations du système, le mouvement est remplacé par un fond fixe.
- La palette de `palette.json` est ajoutée aux thèmes ; contrastes 4,5:1 conservés.
- `themeDuMoment` renvoie la Chandeleur du 28 janvier au 3 février en mode automatique : la nuit garde son bandeau, la fête passe devant la saison.
- Le recto et le verso reprennent les maquettes (390 × 844).

## Tests attendus
- Tests unitaires de `themeDuMoment` : 27 janvier (saison), 28 janvier et 3 février (Chandeleur), 4 février (saison), nuit du 2 février (nuit).
- Rendu du bandeau sans erreur ; capture Expo Web 390 × 844 comparée aux maquettes.

## Hors périmètre
Choix manuel, autres fêtes. La vignette dans l'écran des paramètres suit l'issue de cet écran.

## À vérifier sur téléphone
- Fluidité des animations du bandeau.
- Réduction des animations activée dans le système.
- Lisibilité en plein soleil.

## Dépend de
#12 (thème appliqué à l'écran)
