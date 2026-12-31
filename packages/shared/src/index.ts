// Code partagé par l'application, l'API et le job de génération :
// schémas Zod, types et logique pure, sans React.
export { CATALOGUE, enigmesAffichables } from './enigmes/catalogue';
export { creerTirage, melanger, type Aleatoire } from './enigmes/tirage';
export {
  HISTORIQUE_MAX,
  avancer,
  courant,
  creerHistorique,
  peutReculer,
  reculer,
  type Historique,
} from './enigmes/historique';
export { CatalogueSchema, EnigmeSchema, QUESTION_MAX, type Enigme } from './enigmes/schema';
export { CLES_PALETTE, PALETTES, type CleTheme, type Palette } from './themes/palettes';
export { formaterDateDuJour, formaterTrancheAge } from './formatage/date';
export {
  dateMardiGras,
  datePaques,
  estCarnaval,
  estPaques,
  salutationDuMoment,
  themeDuMoment,
} from './themes/themeDuMoment';
export {
  MODE_AUTOMATIQUE,
  ModeThemeSchema,
  THEMES_AU_CHOIX,
  themeAffiche,
  themeDuJour,
  type ModeTheme,
} from './themes/modeTheme';
export {
  AIDE_AUTOMATIQUE,
  AIDE_UN_THEME_PAR_JOUR,
  NOMS_THEMES,
  NOM_AUTOMATIQUE,
  NOM_UN_THEME_PAR_JOUR,
  idOptionDuMode,
  nomDuMode,
  optionsTheme,
  type OptionTheme,
} from './themes/optionsTheme';
export { PRENOM_MAX, PrenomSchema, nettoyerPrenom, salutationAvecPrenom } from './prenom';
export {
  AgeGroupeSchema,
  enigmesPourAge,
  libelleVoirEnigmes,
  type AgeGroupe,
} from './enigmes/filtrage';
export { compterEnigmes, libelleCatalogue } from './enigmes/apropos';
export { AGE_COUVERT_MAX, AGE_COUVERT_MIN } from './enigmes/controles';
export {
  COULEURS_JEUX,
  OPACITE_DESACTIVE,
  calendrierApparition,
  type CalendrierApparition,
  type RangBouton,
} from './accueil/jeux';
