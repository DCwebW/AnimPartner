# Thème 06 — Pâques
labels: thème, priorité

## Objectif
Porter le thème de Pâques (lapin, panier d'œufs, œufs suspendus, tulipes) dans l'app : bandeau animé et palette, affichés automatiquement du samedi qui précède Pâques jusqu'au lundi de Pâques inclus.

## Contexte
Design validé : `design/propositions/06-paques/` (`bandeau.html`, `enigme.html`, `reponse.html`, `palette.json`). Fête laïque : lapin, œufs, panier, tulipes, papillon. Pâques est une date mobile, déjà calculée par `datePaques` (2027 : dimanche 28 mars, donc période du 27 au 29 mars).

## Critères d'acceptation
- Le bandeau est porté en `react-native-svg`, avec ses animations en Reanimated (rotation lente des rayons, scintillement, dérive du nuage, oscillation des œufs suspendus, oreille du lapin, balancement des tulipes, vol du papillon, chute des pétales), en transformations et opacité seulement.
- Avec la réduction des animations du système, le mouvement est remplacé par un fond fixe.
- La palette de `palette.json` est ajoutée aux thèmes ; contrastes 4,5:1 conservés.
- `themeDuMoment` renvoie Pâques du samedi précédant Pâques au lundi de Pâques inclus, en mode automatique : la nuit garde son bandeau, la fête passe devant la saison.
- Le recto et le verso reprennent les maquettes (390 × 844).

## Tests attendus
- Tests unitaires de `themeDuMoment` : vendredi (saison), samedi (Pâques), dimanche, lundi de Pâques, mardi (saison), nuit en période (nuit) ; années 2027 et 2028 (16 avril).
- Rendu du bandeau sans erreur ; capture Expo Web 390 × 844 comparée aux maquettes.

## Hors périmètre
Choix manuel, autres fêtes. La vignette dans l'écran des paramètres suit l'issue de cet écran.

## À vérifier sur téléphone
- Fluidité des animations du bandeau.
- Réduction des animations activée dans le système.
- Lisibilité en plein soleil.

## Dépend de
#12 (thème appliqué à l'écran)
