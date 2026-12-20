import { CATALOGUE, compterEnigmes, libelleCatalogue, type Palette } from '@animpartner/shared';
import type { ComponentRef, Ref } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { versionApplication } from '@/reglages/version';
import { POLICES } from '@/theme/polices';

import { IconeFlecheRetour } from './icones';

const TRAITS = [
  'M1 3.4Q44 1.6 88 3T176 2.8T264 3.6T349 2.6',
  'M1 2.8Q60 3.8 120 2.6T236 3.2T349 3',
  'M1 3.2Q70 1.8 140 3.1T262 2.7T349 3.3',
] as const;

/** Un trait crayonné entre deux lignes. */
function Trait({ palette: p, d }: { palette: Palette; d: string }) {
  return (
    <Svg
      width="100%"
      height={6}
      viewBox="0 0 350 6"
      preserveAspectRatio="none"
      fill="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Path
        d={d}
        stroke={p.engrenage_bord}
        strokeWidth={1.3}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </Svg>
  );
}

type Props = {
  palette: Palette;
  onRetour: () => void;
  /** Nœud du titre, pour le focus du lecteur d'écran. */
  titre?: Ref<ComponentRef<typeof Text>>;
};

/** Volet « À propos » : version, taille du catalogue, confidentialité et crédits. */
export function VoletAPropos({ palette: p, onRetour, titre }: Props) {
  const version = versionApplication();
  const lignes: { texte: string; fort: boolean }[] = [];
  if (version) lignes.push({ texte: `Version ${version}`, fort: true });
  lignes.push({ texte: libelleCatalogue(compterEnigmes(CATALOGUE)), fort: true });
  lignes.push({
    texte: 'Tes réglages restent sur ce téléphone. Aucune donnée sur les enfants n’est collectée.',
    fort: false,
  });
  lignes.push({
    texte: 'Polices\u00a0: Fraunces et Nunito Sans, sous licence SIL Open Font License.',
    fort: false,
  });

  return (
    <View style={styles.volet}>
      <View style={styles.ligneTitre}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retour aux paramètres"
          onPress={onRetour}
          hitSlop={1}
          style={({ pressed }) => [
            styles.rond,
            {
              backgroundColor: p.engrenage_fond,
              borderColor: p.engrenage_bord,
              boxShadow: `1px 1.5px 0px ${p.ombre_bouton}`,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <IconeFlecheRetour taille={22} couleur={p.encre} />
        </Pressable>
        <Text ref={titre} accessibilityRole="header" style={[styles.titre, { color: p.encre }]}>
          À propos
        </Text>
      </View>

      <View style={styles.lignes}>
        {lignes.map((l, i) => (
          <View key={l.texte} style={styles.lignes}>
            {i > 0 ? <Trait palette={p} d={TRAITS[(i - 1) % TRAITS.length]!} /> : null}
            <Text
              style={[l.fort ? styles.fort : styles.doux, { color: l.fort ? p.encre : p.encre2 }]}
            >
              {l.texte}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  volet: { gap: 14 },
  ligneTitre: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rond: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.4,
    borderRadius: 999,
  },
  titre: { fontFamily: POLICES.fraunces700, fontSize: 23, flexShrink: 1 },
  lignes: { gap: 12 },
  fort: { fontFamily: POLICES.nunito700, fontSize: 15, lineHeight: 22 },
  doux: { fontFamily: POLICES.nunito400, fontSize: 15, lineHeight: 22 },
});
