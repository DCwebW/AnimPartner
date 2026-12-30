import type { CleTheme } from './palettes';

export const HEURE_DEBUT_NUIT = 20;
export const HEURE_FIN_NUIT = 7;

/** Vrai entre 20 h et 7 h. */
export function estNuit(date: Date): boolean {
  const heure = date.getHours();
  return heure >= HEURE_DEBUT_NUIT || heure < HEURE_FIN_NUIT;
}

/** Pâques (calendrier grégorien, algorithme de Meeus/Jones/Butcher), à minuit local. */
export function datePaques(annee: number): Date {
  const a = annee % 19;
  const b = Math.floor(annee / 100);
  const c = annee % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mois = Math.floor((h + l - 7 * m + 114) / 31);
  const jour = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(annee, mois - 1, jour);
}

/** Mardi gras : Pâques − 47 jours, à minuit local. */
export function dateMardiGras(annee: number): Date {
  const paques = datePaques(annee);
  return new Date(annee, paques.getMonth(), paques.getDate() - 47);
}

/** Vrai du huitième jour avant Mardi gras (7 jours avant) à Mardi gras inclus. */
export function estCarnaval(date: Date): boolean {
  const jour = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const fin = dateMardiGras(date.getFullYear());
  const debut = new Date(fin.getFullYear(), fin.getMonth(), fin.getDate() - 7);
  return jour >= debut && jour <= fin;
}

/** Vrai du samedi qui précède Pâques au lundi de Pâques inclus. */
export function estPaques(date: Date): boolean {
  const jour = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const paques = datePaques(date.getFullYear());
  const debut = new Date(paques.getFullYear(), paques.getMonth(), paques.getDate() - 1);
  const fin = new Date(paques.getFullYear(), paques.getMonth(), paques.getDate() + 1);
  return jour >= debut && jour <= fin;
}

/** Thème à afficher pour une date locale : la nuit prime, puis une fête dans sa période, puis la saison. */
export function themeDuMoment(date: Date): CleTheme {
  if (estNuit(date)) return 'nuit';
  const mois = date.getMonth() + 1;
  if (mois === 12 && date.getDate() <= 26) return 'noel';
  if (estCarnaval(date)) return 'carnaval';
  if (estPaques(date)) return 'paques';
  if ((mois === 12 && date.getDate() >= 27) || (mois === 1 && date.getDate() <= 3)) return 'jourAn';
  if (mois === 1 && date.getDate() <= 12) return 'epiphanie';
  if ((mois === 1 && date.getDate() >= 28) || (mois === 2 && date.getDate() <= 3))
    return 'chandeleur';
  if (mois === 12 || mois <= 2) return 'hiver';
  if (mois >= 9) return 'automne';
  return 'beauTemps';
}

/** « Bonsoir » avec le thème nuit, « Bonjour » sinon. */
export function salutationDuMoment(date: Date): 'Bonjour' | 'Bonsoir' {
  return themeDuMoment(date) === 'nuit' ? 'Bonsoir' : 'Bonjour';
}
