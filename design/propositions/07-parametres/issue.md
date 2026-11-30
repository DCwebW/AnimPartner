# Écran des paramètres — compléments de la maquette
labels: thème

## Objectif
Compléter l'issue #55 avec les détails visuels de la maquette `design/propositions/07-parametres/parametres.html`, que #55 ne dit pas, et signaler ses écarts avec #54 à #58.

## Contexte
Maquette validée : `design/propositions/07-parametres/` (`parametres.html`, captures dont l'état « confirmation dépliée »). Comportement : #54 à #58. Cette issue ne le répète pas.

## Critères d'acceptation
- Cadre : liseré de ciel de 36 px (`fond_scene`) en haut, puis feuille aux coins 30 / 26 px, papier hachuré, défilement interne.
- « Retour à l'énigme » : pastille blanche de 48 px de haut, bord et ombre dure de l'engrenage, icône chevron.
- Titre « Paramètres » en Fraunces 700, 28 / 34.
- Titres de section en capitales 12 px, +10 %, couleur du lien : « Ton prénom » (libellé du champ), « Thème », « Lecture », « Mes données ». « À propos » est un titre Fraunces 600, 20 / 26.
- Option de thème : carte de 60 px (64 px avec texte d'aide), vignette 72 × 44 à gauche, pastille ronde de 26 px à droite. L'option choisie : contour de 2 px à la couleur du bouton, nom en 800, coche blanche dans une pastille pleine.
- Ligne d'aide sous la liste : « Le thème choisi s'applique tout de suite, jour et nuit. »
- Interrupteur : piste de 52 × 30 px ; éteint `#EDE2C8` avec bouton `#6B625B`, allumé couleur du bouton avec bouton blanc.
- Confirmation d'effacement : carte blanche dépliée à la place du bouton ; « Tout effacer » en bouton principal du thème (aucune couleur d'alerte n'existe : à trancher avant de coder).
- Les vignettes sont des SVG fixes par thème (voir la maquette), « Un thème par jour » et « Automatique » ayant les leurs.

## Tests attendus
- Les titres de section et la ligne d'aide sont présents ; l'ordre des rubriques suit la maquette.
- Capture Expo Web 390 × 844 comparée à `captures/parametres.png`.

## Hors périmètre
Les paysages et les pays eux-mêmes ; toute nouvelle clé de palette.

## À vérifier sur téléphone
- Défilement fluide avec toutes les vignettes.
- Lisibilité des vignettes et de la coche en plein soleil.

## Dépend de
#55
