# Thème 05 — Carnaval
labels: thème, priorité

## Objectif
Porter le thème du Carnaval (masque, ballons, serpentins) dans l'app : bandeau animé et palette, affichés automatiquement les 7 jours qui précèdent Mardi gras, et le jour de Mardi gras.

## Contexte
Design validé : `design/propositions/05-carnaval/` (`bandeau.html`, `enigme.html`, `reponse.html`, `palette.json`). Fête laïque : masque, ballons, chapeau de fête, serpentins, fanions, confettis. Mardi gras = Pâques − 47 jours (2027 : 9 février, donc période du 2 au 9 février).

## Critères d'acceptation
- Le bandeau est porté en `react-native-svg`, avec ses animations en Reanimated (scintillement des étoiles, dérive du nuage, flottement des ballons, balancement du masque, ondulation des serpentins, chute des confettis), en transformations et opacité seulement.
- Avec la réduction des animations du système, le mouvement est remplacé par un fond fixe.
- La palette de `palette.json` est ajoutée aux thèmes ; contrastes 4,5:1 conservés.
- `themeDuMoment` renvoie le Carnaval du huitième jour avant Mardi gras jusqu'à Mardi gras inclus, en mode automatique (date de Mardi gras calculée à partir de Pâques − 47 jours) : la nuit garde son bandeau, la fête passe devant la saison.
- Le recto et le verso reprennent les maquettes (390 × 844).

## Tests attendus
- Tests unitaires de la date de Mardi gras (2027 : 9 février ; 2028 : 29 février) et de `themeDuMoment` : veille de période (saison), premier jour, Mardi gras (Carnaval), lendemain (saison), nuit en période (nuit).
- Rendu du bandeau sans erreur ; capture Expo Web 390 × 844 comparée aux maquettes.

## Hors périmètre
Choix manuel, autres fêtes. La vignette dans l'écran des paramètres suit l'issue de cet écran.

## À vérifier sur téléphone
- Fluidité des animations du bandeau.
- Réduction des animations activée dans le système.
- Lisibilité en plein soleil.

## Dépend de
#12 (thème appliqué à l'écran)
