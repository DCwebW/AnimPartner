# Thème 03 — Épiphanie

## Intention
Un matin de janvier doré, laïque et gourmand : ciel safran hachuré, soleil pâle, toits de village
avec cheminées qui fument, guirlande de fanions, et au centre une galette des rois couronnée de
papier doré. Deux couronnes en papier flottent dans le ciel. Distinct de Noël (rouge/vert) et du
Jour de l'an (nuit indigo) : ici dominent le safran et le prune. La feuille reste crème ; le verso
est prune, le bouton prune.

## Recherche
Accès web non utilisé : travail à partir de références connues (galette frangipane rayée en
losanges ou en rosace, couronnes en papier des boulangeries, villages aux toits tuiles en hiver).
Aucune illustration existante recopiée ; style (hachures, traits `#4A3F36`) repris de `HiverNeige`
et du thème 02.

## Choix
- Aucun symbole religieux : galette, couronne en papier, fanions, fumées, toits. Les rois mages et la
  crèche sont volontairement absents ; la fête est montrée comme celle de la galette.
- Bandeau SVG en ligne, sans ressource externe ; transformations et opacité seulement :
  5 scintillements, 3 fumées, 2 couronnes flottantes (balancement), 1 galette (pulsation douce),
  1 couche de poussière dorée = 12 éléments animés. `prefers-reduced-motion` arrête tout.
- La galette est en partie masquée par la feuille : elle « dépasse » derrière, comme les ballons du
  thème 02.
- Fichiers d'écran dérivés de ceux du thème 02 (même structure et mêmes dimensions) ; seuls le
  bandeau, les couleurs et les textes d'exemple changent. `palette.json` reprend toutes les clés
  d'une entrée de `THEMES`.
- Captures prises avec Playwright, réduction des animations activée (image fixe).

## Contrastes (WCAG, rapport de luminance)
| Texte / fond | Rapport |
| --- | --- |
| Énigme `#23201E` sur recto `#FFFFFF` | 16,19 |
| Étiquette « Énigme » `#7A2F7F` sur `#FFFFFF` | 8,27 |
| Puce d'âge `#5E1F63` sur `#F1DDF2` | 8,84 |
| Réponse `#FFFFFF` sur verso `#4B1F57` | 12,86 |
| Kicker `#F6E3A8` sur `#4B1F57` | 10,09 |
| Explication `#F3E4F4` sur `#4B1F57` | 10,54 |
| Bouton `#FFFFFF` sur `#7A2F7F` | 8,27 |
| Lien `#5E1F63` sur feuille `#FFF4DC` | 10,38 |
| Salutation `#23201E` sur feuille | 14,83 |
| Date/météo `#5E4A5F` sur feuille | 7,34 |

## À valider
- Bandeau clair et chaud sous une feuille crème : le contraste de la feuille repose sur l'ombre et
  le trait, comme pour le beau temps.
- Texte d'exemple : « Mercredi 6 janvier · Ciel clair, 4 °C » (contenu d'exemple).
- Énigme d'exemple : la galette des rois.
