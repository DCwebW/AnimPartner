import { PALETTES, type CleTheme, type Palette } from '@animpartner/shared';
import type { ReactNode } from 'react';

import { BandeauAutomne } from '@/bandeaux/BandeauAutomne';
import { BandeauCarnaval } from '@/bandeaux/BandeauCarnaval';
import { BandeauChandeleur } from '@/bandeaux/BandeauChandeleur';
import { BandeauEpiphanie } from '@/bandeaux/BandeauEpiphanie';
import { BandeauHiver } from '@/bandeaux/BandeauHiver';
import { BandeauJourAn } from '@/bandeaux/BandeauJourAn';
import { BandeauNoel } from '@/bandeaux/BandeauNoel';
import { BandeauNuit } from '@/bandeaux/BandeauNuit';
import { BandeauPaques } from '@/bandeaux/BandeauPaques';
import { BandeauVent } from '@/bandeaux/BandeauVent';

export function paletteDe(cle: CleTheme): Palette {
  return PALETTES[cle];
}

/** La scène du bandeau du thème, à la largeur de l'écran. */
export function bandeauDe(cle: CleTheme, largeur: number): ReactNode {
  switch (cle) {
    case 'paques':
      return <BandeauPaques largeur={largeur} />;
    case 'carnaval':
      return <BandeauCarnaval largeur={largeur} />;
    case 'chandeleur':
      return <BandeauChandeleur largeur={largeur} />;
    case 'epiphanie':
      return <BandeauEpiphanie largeur={largeur} />;
    case 'jourAn':
      return <BandeauJourAn largeur={largeur} />;
    case 'noel':
      return <BandeauNoel largeur={largeur} />;
    case 'nuit':
      return <BandeauNuit largeur={largeur} />;
    case 'hiver':
      return <BandeauHiver largeur={largeur} />;
    case 'automne':
      return <BandeauAutomne largeur={largeur} />;
    default:
      return <BandeauVent largeur={largeur} />;
  }
}
