import { THEMES_AU_CHOIX, type ModeTheme } from './modeTheme';
import { PALETTES, type CleTheme } from './palettes';

/** Nom de chaque thème, dans une table unique : un thème ajouté ne demande qu'une ligne ici. */
export const NOMS_THEMES: Record<CleTheme, string> = {
  beauTemps: 'Beau temps',
  nuit: 'Nuit',
  hiver: 'Hiver',
  automne: 'Automne',
  noel: 'Noël',
  jourAn: 'Jour de l’an',
  epiphanie: 'Épiphanie',
  chandeleur: 'Chandeleur',
  carnaval: 'Carnaval',
  paques: 'Pâques',
};

export const NOM_AUTOMATIQUE = 'Automatique';
export const NOM_UN_THEME_PAR_JOUR = 'Un thème par jour';
export const AIDE_AUTOMATIQUE = 'Suit l’heure, la saison et les fêtes.';
export const AIDE_UN_THEME_PAR_JOUR = 'Un paysage différent chaque jour, la nuit le soir.';

/** Une ligne du choix de thème : un mode, avec son nom et son éventuel texte d'aide. */
export type OptionTheme = {
  /** Identifiant stable : `automatique`, `aleatoire` ou la clé du thème fixe. */
  id: string;
  mode: ModeTheme;
  nom: string;
  aide: string | null;
  /** Le thème dont la vignette montre le bandeau ; `null` pour les deux modes automatiques. */
  theme: CleTheme | null;
};

/**
 * Les options dans l'ordre de l'écran : Automatique, Un thème par jour, les fêtes, la nuit,
 * puis les thèmes au choix. Tout vient de `PALETTES` et de `THEMES_AU_CHOIX`, lus à chaque
 * appel : ajouter un thème ajoute son option, sans autre changement.
 */
export function optionsTheme(): OptionTheme[] {
  const choix = [...THEMES_AU_CHOIX];
  const fetes = (Object.keys(PALETTES) as CleTheme[]).filter(
    (cle) => cle !== 'nuit' && !choix.includes(cle),
  );
  const fixe = (theme: CleTheme): OptionTheme => ({
    id: theme,
    mode: { mode: 'fixe', theme },
    nom: NOMS_THEMES[theme] ?? theme,
    aide: null,
    theme,
  });
  return [
    {
      id: 'automatique',
      mode: { mode: 'automatique' },
      nom: NOM_AUTOMATIQUE,
      aide: AIDE_AUTOMATIQUE,
      theme: null,
    },
    {
      id: 'aleatoire',
      mode: { mode: 'aleatoire' },
      nom: NOM_UN_THEME_PAR_JOUR,
      aide: AIDE_UN_THEME_PAR_JOUR,
      theme: null,
    },
    ...fetes.map(fixe),
    fixe('nuit'),
    ...choix.map(fixe),
  ];
}

/** L'identifiant de l'option qui correspond à un mode. */
export function idOptionDuMode(mode: ModeTheme): string {
  return mode.mode === 'fixe' ? mode.theme : mode.mode;
}

/** Nom de l'option appliquée, pour « Actuel : … ». */
export function nomDuMode(mode: ModeTheme): string {
  const option = optionsTheme().find((o) => o.id === idOptionDuMode(mode));
  return option?.nom ?? NOM_AUTOMATIQUE;
}
