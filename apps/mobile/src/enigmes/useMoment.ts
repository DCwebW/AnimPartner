import { salutationDuMoment, themeAffiche, type CleTheme, type Palette } from '@animpartner/shared';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { useModeTheme } from '@/reglages/useModeTheme';
import { paletteDe } from '@/theme/themes';

const horloge = () => new Date();

type Moment = { cle: CleTheme; palette: Palette; date: Date };

/**
 * Le thème et la date du moment, recalculés au retour de l'app au premier plan.
 * `null` tant que le mode de thème n'est pas lu : pas de thème par défaut remplacé ensuite.
 */
export function useMoment(force?: CleTheme, maintenant: () => Date = horloge): Moment | null {
  const { mode, charge } = useModeTheme();
  const [date, setDate] = useState(maintenant);

  useEffect(() => {
    const abonnement = AppState.addEventListener('change', (etat) => {
      if (etat === 'active') setDate(maintenant());
    });
    return () => abonnement.remove();
  }, [maintenant]);

  if (!charge && !force) return null;
  const cle = force ?? themeAffiche(mode, date);
  // La salutation suit l'heure, jamais le mode ; le thème forcé (recette) garde celle de sa palette.
  const base = paletteDe(cle);
  const palette = force ? base : { ...base, salut: salutationDuMoment(date) };
  return { cle, palette, date };
}
