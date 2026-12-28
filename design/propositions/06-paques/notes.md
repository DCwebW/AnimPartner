# Thème 06 — Pâques

## Intention
Un matin de chasse aux œufs : ciel jaune beurre hachuré, collines et prairie vert tendre, un lapin
assis près d'un panier d'œufs décorés, cinq œufs suspendus à des fils (l'« arbre de Pâques »), des
tulipes, un papillon et des pétales qui tombent. Distinct de Noël (rouge/vert), de la Chandeleur
(menthe/brun), de l'Épiphanie (safran/prune) et du Carnaval (framboise/violet) : ici dominent le
jaune beurre et un bleu canard. Feuille crème ; verso bleu canard profond ; bouton bleu canard.

## Recherche
Accès web non utilisé : travail à partir de références connues (chasse aux œufs, œufs peints
à motifs zigzag, pois et bandes, œufs suspendus aux branches, tulipes de printemps, lapin de
Pâques, palettes pastel de printemps). Aucune illustration existante recopiée ; le style (hachures,
traits `#4A3F36`) reprend `VentBeauTemps` et les thèmes 02 à 05.

## Choix
- Fête laïque : lapin, œufs, panier, tulipes, papillon. Ni cloche, ni croix, ni agneau pascal.
- Bandeau SVG en ligne, sans ressource externe ; transformations et opacité seulement :
  2 scintillements, rayons du soleil (rotation lente), 1 nuage, 3 œufs suspendus qui oscillent,
  1 oreille de lapin, 4 tulipes, 1 papillon, 1 chute de pétales = 13 éléments animés.
  `prefers-reduced-motion` arrête tout.
- Fichiers d'écran dérivés du thème 05 (même structure, mêmes dimensions) ; seuls le bandeau, les
  couleurs et les textes d'exemple changent. `palette.json` reprend toutes les clés d'une entrée de
  `THEMES`, avec `key` « Paques ».
- Date d'exemple : samedi 27 mars 2027 (Pâques 2027 = dimanche 28 mars).
- Captures prises avec Playwright, réduction des animations activée (image fixe).

## Contrastes (WCAG, rapport de luminance)
| Texte / fond | Rapport |
| --- | --- |
| Énigme `#23201E` sur recto `#FFFFFF` | 16,19 |
| Étiquette « Énigme » `#1B6E7E` sur `#FFFFFF` | 5,87 |
| Puce d'âge `#0F4C58` sur `#D9F0F2` | 8,06 |
| Réponse `#FFFFFF` sur verso `#1E4F5C` | 9,02 |
| Kicker `#FFD97A` sur `#1E4F5C` | 6,64 |
| Explication `#E3F1F3` sur `#1E4F5C` | 7,79 |
| Bouton `#FFFFFF` sur `#1B6E7E` | 5,87 |
| Lien `#0F4C58` sur feuille `#FFFBEA` | 9,22 |
| Salutation `#23201E` sur feuille | 15,61 |
| Date/météo `#4A5A5E` sur feuille | 6,94 |

## À valider
- Palette jaune beurre + bleu canard (le bleu évite un second vert après Noël et les paysages à venir).
- Énigme d'exemple : l'œuf en chocolat. Texte d'exemple : « Samedi 27 mars · Éclaircies, 14 °C ».
- Période d'affichage : du samedi avant Pâques au lundi de Pâques.
