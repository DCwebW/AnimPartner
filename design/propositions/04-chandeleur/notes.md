# Thème 04 — Chandeleur

## Intention
Une cuisine en fête un matin de février : ciel menthe hachuré, collines pâles, une poêle d'où saute
une crêpe, une pile de crêpes dorées, un citron, un sucrier et un pot de confiture, sous une guirlande
de fanions. Distinct de Noël (rouge/vert), du Jour de l'an (nuit indigo) et de l'Épiphanie (safran/prune) :
ici dominent la menthe et le brun-orangé de la crêpe. La feuille reste crème ; le verso est vert-bleu
profond, le bouton brun-orangé.

## Recherche
Accès web non utilisé : travail à partir de références connues (crêpes empilées en tas, poêle à
manche long, citron coupé, sucrier rayé, fanions de fête). Aucune illustration existante recopiée ;
le style (hachures, traits `#4A3F36`) reprend `VentBeauTemps` et les thèmes 02 et 03.

## Choix
- Fête traitée de façon laïque : crêpes, poêle, citron, sucre, confiture, fanions. Ni bougie ni
  symbole religieux, malgré l'origine du nom de la fête.
- Bandeau SVG en ligne, sans ressource externe ; transformations et opacité seulement :
  3 scintillements, 2 nuages qui dérivent, 3 vapeurs, 1 crêpe qui saute et se retourne, 1 poêle qui
  se balance, 1 couche de sucre glace qui tombe = 11 éléments animés. `prefers-reduced-motion`
  arrête tout.
- Pile de crêpes, poêle et objets remontés de 26 px pour rester visibles au-dessus de la feuille.
- Fichiers d'écran dérivés du thème 03 (même structure, mêmes dimensions) ; seuls le bandeau, les
  couleurs et les textes d'exemple changent. `palette.json` reprend toutes les clés d'une entrée de
  `THEMES`.
- Captures prises avec Playwright, réduction des animations activée (image fixe).

## Contrastes (WCAG, rapport de luminance)
| Texte / fond | Rapport |
| --- | --- |
| Énigme `#23201E` sur recto `#FFFFFF` | 16,19 |
| Étiquette « Énigme » `#A8480F` sur `#FFFFFF` | 5,84 |
| Puce d'âge `#7A3208` sur `#FBE0C4` | 7,24 |
| Réponse `#FFFFFF` sur verso `#1F4F54` | 9,11 |
| Kicker `#F6E3A8` sur `#1F4F54` | 7,15 |
| Explication `#E3F3F1` sur `#1F4F54` | 7,96 |
| Bouton `#FFFFFF` sur `#A8480F` | 5,84 |
| Lien `#7A3208` sur feuille `#FFF6DE` | 8,52 |
| Salutation `#23201E` sur feuille | 15,03 |
| Date/météo `#4F5A52` sur feuille | 6,68 |

## À valider
- Palette menthe + brun-orangé, assez éloignée de l'Épiphanie.
- Texte d'exemple : « Mardi 2 février · Éclaircies, 6 °C » (contenu d'exemple).
- Énigme d'exemple : la crêpe (« On me fait sauter dans la poêle, puis on me plie avec du sucre. »).
