import type { Palette } from '@animpartner/shared';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';

import { POLICES } from '@/theme/polices';

type PropsBouton = {
  palette: Palette;
  libelle: string;
  icone: ReactNode;
  onPress: PressableProps['onPress'];
  disabled?: boolean;
};

export function BoutonPrincipal({ palette: p, libelle, icone, onPress, disabled }: PropsBouton) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={libelle}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.principal,
        {
          backgroundColor: p.bouton,
          borderColor: p.bord_bouton,
          boxShadow: `1px 1.5px 0px ${p.ombre_bouton}`,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {icone}
      <Text style={[styles.textePrincipal, { color: p.bouton_texte }]}>{libelle}</Text>
    </Pressable>
  );
}

export function BoutonSecondaire({ palette: p, libelle, icone, onPress, disabled }: PropsBouton) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={libelle}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.secondaire, { opacity: pressed ? 0.6 : 1 }]}
    >
      {icone}
      <Text style={[styles.texteSecondaire, { color: p.lien }]}>{libelle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  principal: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1.4,
    borderRadius: 999,
  },
  textePrincipal: { fontFamily: POLICES.nunito800, fontSize: 16 },
  secondaire: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  texteSecondaire: { fontFamily: POLICES.nunito700, fontSize: 15 },
});
