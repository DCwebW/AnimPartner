# Thème 05 — Carnaval

## Intention
Un matin de fête : ciel rose hachuré, collines lilas, un masque sur son bâton, deux ballons, un
chapeau pointu, des serpentins et une guirlande de fanions. Distinct de Noël (rouge/vert), de la
Chandeleur (menthe/brun) et de l'Épiphanie (safran/prune) : ici dominent le rose framboise et le
violet. Feuille crème ; verso violet profond ; bouton framboise.

## Recherche
Accès web non utilisé : travail à partir de références connues (masque de carnaval vénitien en
« loup », ballons, cotillons, serpentins, fanions). Aucune illustration existante recopiée ; le style
(hachures, traits `#4A3F36`) reprend `VentBeauTemps` et les thèmes 02 à 04.

## Choix
- Fête laïque : masque, ballons, chapeau de fête, serpentins, confettis. Aucun personnage costumé
  ni caricature.
- Bandeau SVG en ligne, sans ressource externe ; transformations et opacité seulement :
  3 scintillements, 1 nuage, 2 ballons, 1 masque qui se balance, 2 serpentins, 1 chute de
  confettis = 10 éléments animés. `prefers-reduced-motion` arrête tout.
- Fichiers d'écran dérivés du thème 04 (même structure, mêmes dimensions) ; seuls le bandeau, les
  couleurs et les textes d'exemple changent. `palette.json` reprend toutes les clés d'une entrée de
  `THEMES`.
- Date d'exemple : mardi 9 février 2027 (Mardi gras 2027 = Pâques 28 mars − 47 jours).
- Captures prises avec Playwright, réduction des animations activée (image fixe).

## Contrastes (WCAG, rapport de luminance)
| Texte / fond | Rapport |
| --- | --- |
| Énigme `#23201E` sur recto `#FFFFFF` | 16,19 |
| Étiquette « Énigme » `#A3174F` sur `#FFFFFF` | 7,52 |
| Puce d'âge `#7A0F38` sur `#FADCE8` | 8,43 |
| Réponse `#FFFFFF` sur verso `#3D2A6B` | 12,06 |
| Kicker `#FFD97A` sur `#3D2A6B` | 8,87 |
| Explication `#ECE6FA` sur `#3D2A6B` | 9,91 |
| Bouton `#FFFFFF` sur `#A3174F` | 7,52 |
| Lien `#7A0F38` sur feuille `#FFF7E3` | 10,07 |
| Salutation `#23201E` sur feuille | 15,16 |
| Date/météo `#5A4A5E` sur feuille | 7,63 |

## À valider
- Palette framboise + violet.
- Énigme d'exemple : le masque. Texte d'exemple : « Mardi 9 février · Éclaircies, 8 °C ».
- Période d'affichage : du 2 février au Mardi gras (7 jours avant + le jour même).
