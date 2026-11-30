# Itération 07 — Écran des paramètres

## Intention
L'écran ouvert par l'engrenage, sans bandeau, dans le cadre de l'écran d'énigme : feuille
relevée sur un liseré de ciel, papier hachuré, même crayonné. Palette du thème Beau temps
(feuille `#FEF3D4`, bouton `#0E6E99`, lien `#0E5A7D`), qui est celle de l'écran en
exemple. Aucune nouvelle clé de palette : tout vient de clés existantes.

## Contenu, de haut en bas
1. Bouton « Retour à l'énigme » (pastille blanche de 48 px, comme l'engrenage) et titre « Paramètres ».
2. « Ton prénom » : champ de 52 px, rayon 12, 30 caractères au plus.
3. « Thème » : `radiogroup`. Chaque option est une carte de 60 à 64 px avec **vignette fixe** de 72 × 44, nom,
   aide éventuelle et pastille ronde. L'option choisie se reconnaît à la **coche pleine** et au contour de 2 px
   (pas seulement à la couleur). Ordre : Automatique, Un thème par jour, Noël, Jour de l'an, Nuit, Beau temps,
   Hiver, Automne. La liste est une simple colonne de cartes identiques : six paysages et six pays
   s'ajoutent à la suite sans changer la mise en page (l'écran défile, 1 510 px de haut avec huit options).
4. « Lecture » : interrupteur « Garder l'écran allumé » (rangée de 64 px entière cliquable).
5. « Mes données » : bouton secondaire « Effacer mes données ». Il déplie à sa place la confirmation
   (texte, « Tout effacer », lien « Annuler ») ; voir `captures/parametres-confirmation.png`.
6. « À propos » : version, nombre d'énigmes, confidentialité, crédits des polices.

## Recherche
Accès web non utilisé : travail à partir des écrans existants et des issues #54 à #58. Les
vignettes sont des paysages simplifiés repris des couleurs de chaque bandeau, jamais animés.

## Contrastes (WCAG)
| Texte / fond | Rapport |
| --- | --- |
| Titre `#23201E` sur feuille `#FEF3D4` | 14,64 |
| Texte d'aide `#6B625B` sur feuille | 5,39 |
| Texte d'aide `#6B625B` sur blanc | 5,96 |
| Libellés de section et liens `#0E5A7D` sur feuille | 6,84 |
| Lien `#0E5A7D` sur blanc | 7,56 |
| « Tout effacer » `#FFFFFF` sur `#0E6E99` | 5,66 |
| Coche blanche sur `#0E6E99` | 5,66 |

## Écarts avec les issues #54 à #58, et choix à valider
- **Pas de couleur d'alerte** : « Tout effacer » reprend le bouton principal du thème, faute de clé de
  palette d'alerte (#57 demande de le signaler). À trancher par le porteur.
- Rubriques « Lecture » et « Mes données » : petits titres de section ajoutés pour structurer l'écran, non
  demandés par les issues.
- Phrase sous la liste : « Le thème choisi s'applique tout de suite, jour et nuit. » (ajout).
- Interrupteur : piste `#EDE2C8` et bouton `#6B625B` éteints ; allumé, piste `#0E6E99`, bouton blanc
  (non dessiné, état attendu).
- La maquette montre le thème Beau temps ; le nom de la section « Mes données » n'est pas un libellé d'issue.
- Le bandeau est remplacé par un liseré de ciel de 36 px (`fond_scene`) : la feuille ne couvre pas tout l'écran.
