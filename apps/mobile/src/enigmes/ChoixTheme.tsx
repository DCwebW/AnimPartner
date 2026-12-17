import {
  PALETTES,
  idOptionDuMode,
  optionsTheme,
  type ModeTheme,
  type OptionTheme,
  type Palette,
} from '@animpartner/shared';
import { useState, type ComponentRef, type Ref } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BandeauxFiges } from '@/bandeaux/useBoucle';
import { POLICES } from '@/theme/polices';
import { bandeauDe } from '@/theme/themes';

import { BoutonPrincipal } from './Boutons';
import { IconeAutomatique, IconeCoche, IconeDe, IconeFlecheRetour } from './icones';

const HAUTEUR_VIGNETTE = 84;
/** Largeur estimée d'une tuile avant sa mesure : (390 − 2 × 20 − 14) / 2. */
const LARGEUR_TUILE_ESTIMEE = 168;
const RAYONS_TUILES = [
  '22px 26px 21px 25px',
  '25px 21px 26px 22px',
  '21px 25px 22px 26px',
  '26px 22px 25px 21px',
  '24px 20px 25px 22px',
  '20px 24px 21px 25px',
  '23px 26px 20px 24px',
  '25px 22px 24px 20px',
  '22px 24px 26px 21px',
] as const;

type Props = {
  palette: Palette;
  /** Le mode appliqué : son option porte « Actuel » et part sélectionnée. */
  mode: ModeTheme;
  /** L'option sélectionnée, pas encore appliquée. */
  choix: string;
  onChoisir: (id: string) => void;
  onAppliquer: () => void;
  onRetour: () => void;
  /** Nœud du titre, pour le focus du lecteur d'écran. */
  titre?: Ref<ComponentRef<typeof Text>>;
  /** Hauteur fixe du volet : la liste défile dans la place restante. */
  hauteur: number;
};

/**
 * Volet « Thème » : une liste d'options en `radiogroup`, générée depuis `PALETTES` et
 * `THEMES_AU_CHOIX`. Choisir sélectionne seulement ; « Appliquer » change le mode.
 */
export function ChoixTheme({
  palette: p,
  mode,
  choix,
  onChoisir,
  onAppliquer,
  onRetour,
  titre,
  hauteur,
}: Props) {
  const options = optionsTheme();
  const actuel = idOptionDuMode(mode);
  const larges = options.filter((o) => o.theme === null);
  const vignettes = options.filter((o) => o.theme !== null);
  const modifie = choix !== actuel;
  const rangees: OptionTheme[][] = [];
  for (let i = 0; i < vignettes.length; i += 2) rangees.push(vignettes.slice(i, i + 2));

  return (
    <View style={[styles.volet, { height: hauteur }]}>
      <View style={styles.entete}>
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
            Thème
          </Text>
        </View>
        <Text style={[styles.aide, { color: p.encre2 }]}>
          Le bandeau et les couleurs de l’écran.
        </Text>
      </View>

      <ScrollView
        style={styles.liste}
        contentContainerStyle={styles.contenuListe}
        showsVerticalScrollIndicator={false}
      >
        <View
          testID="groupe-theme"
          accessibilityRole="radiogroup"
          accessibilityLabel="Thème"
          style={styles.groupe}
        >
          {larges.map((option, i) => (
            <TuileLarge
              key={option.id}
              palette={p}
              option={option}
              rayons={RAYONS_TUILES[i % RAYONS_TUILES.length]!}
              choisie={choix === option.id}
              actuelle={actuel === option.id}
              onPress={() => onChoisir(option.id)}
            />
          ))}
          <View style={styles.grille}>
            {rangees.map((rangee) => (
              <View key={rangee[0]!.id} style={styles.rangee}>
                {rangee.map((option, j) => (
                  <TuileVignette
                    key={option.id}
                    option={option}
                    palette={p}
                    rayons={RAYONS_TUILES[(larges.length + j) % RAYONS_TUILES.length]!}
                    choisie={choix === option.id}
                    actuelle={actuel === option.id}
                    onPress={() => onChoisir(option.id)}
                  />
                ))}
                {rangee.length === 1 ? <View style={styles.vide} /> : null}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <BoutonPrincipal
        palette={p}
        libelle="Appliquer"
        disabled={!modifie}
        icone={<IconeCoche taille={20} couleur={p.bouton_texte} />}
        onPress={onAppliquer}
      />
    </View>
  );
}

function libelleOption(option: OptionTheme, actuelle: boolean): string {
  return [option.nom, option.aide, actuelle ? 'thème actuel' : null].filter(Boolean).join(', ');
}

/** Rond plein avec une coche blanche : la marque de l'option sélectionnée, en plus de la couleur. */
function Coche({ palette: p, style }: { palette: Palette; style?: object }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.coche,
        {
          backgroundColor: p.bouton,
          borderColor: p.engrenage_fond,
          boxShadow: `0px 1px 3px ${p.ombre}`,
        },
        style,
      ]}
    >
      <IconeCoche taille={15} couleur={p.bouton_texte} />
    </View>
  );
}

function Actuel({ palette: p }: { palette: Palette }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.etiquette, { backgroundColor: p.puce_fond }]}
    >
      <Text style={[styles.texteEtiquette, { color: p.puce_texte }]}>Actuel</Text>
    </View>
  );
}

function contourTuile(p: Palette, choisie: boolean, rayons: string) {
  return {
    backgroundColor: p.engrenage_fond,
    borderColor: choisie ? p.bouton : p.engrenage_bord,
    borderWidth: choisie ? 3 : 1.4,
    borderRadius: 24,
    boxShadow: choisie
      ? `0px 0px 0px 4px ${p.puce_fond}, 1px 1.5px 0px ${p.ombre_bouton}`
      : `1px 1.5px 0px ${p.ombre_bouton}`,
    // Les coins inégaux de la planche, en pixels : l'ordre est haut-gauche, haut-droit, bas-droit, bas-gauche.
    ...coins(rayons),
  };
}

function coins(rayons: string) {
  const [hg, hd, bd, bg] = rayons.split(' ').map((r) => parseInt(r, 10));
  return {
    borderTopLeftRadius: hg,
    borderTopRightRadius: hd,
    borderBottomRightRadius: bd,
    borderBottomLeftRadius: bg,
  };
}

function TuileLarge({
  palette: p,
  option,
  rayons,
  choisie,
  actuelle,
  onPress,
}: {
  palette: Palette;
  option: OptionTheme;
  rayons: string;
  choisie: boolean;
  actuelle: boolean;
  onPress: () => void;
}) {
  const Icone = option.id === 'automatique' ? IconeAutomatique : IconeDe;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={libelleOption(option, actuelle)}
      accessibilityState={{ checked: choisie }}
      onPress={onPress}
      style={[styles.large, contourTuile(p, choisie, rayons)]}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.icone, { backgroundColor: p.puce_fond, borderColor: p.engrenage_bord }]}
      >
        <Icone taille={26} couleur={p.recto_accent} />
      </View>
      <View style={styles.textes}>
        <View style={styles.ligneNom}>
          <Text style={[styles.nom, { color: p.encre }]}>{option.nom}</Text>
          {actuelle ? <Actuel palette={p} /> : null}
        </View>
        <Text style={[styles.texteAide, { color: p.encre2 }]}>{option.aide}</Text>
      </View>
      {choisie ? <Coche palette={p} /> : null}
    </Pressable>
  );
}

function TuileVignette({
  palette: p,
  option,
  rayons,
  choisie,
  actuelle,
  onPress,
}: {
  palette: Palette;
  option: OptionTheme;
  rayons: string;
  choisie: boolean;
  actuelle: boolean;
  onPress: () => void;
}) {
  const [largeur, setLargeur] = useState(LARGEUR_TUILE_ESTIMEE);
  const theme = option.theme!;
  // Le bandeau est dessiné à la largeur de la vignette, puis cadré sur son milieu.
  const hauteurBandeau = (largeur * 200) / 390;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={libelleOption(option, actuelle)}
      accessibilityState={{ checked: choisie }}
      onPress={onPress}
      onLayout={(e) =>
        setLargeur(Math.max(1, e.nativeEvent.layout.width - (choisie ? 6 : 2.8) - 16))
      }
      style={[styles.vignetteTuile, contourTuile(p, choisie, rayons)]}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.vignette,
          { backgroundColor: PALETTES[theme].fond_scene, borderColor: p.engrenage_bord },
        ]}
      >
        {/* Seule la vignette sélectionnée bouge. */}
        <BandeauxFiges.Provider value={!choisie}>
          <View
            pointerEvents="none"
            style={{ position: 'absolute', top: (HAUTEUR_VIGNETTE - hauteurBandeau) / 2, left: 0 }}
          >
            {bandeauDe(theme, largeur)}
          </View>
        </BandeauxFiges.Provider>
      </View>
      <View style={styles.ligneVignette}>
        <Text style={[styles.nom, { color: p.encre }]}>{option.nom}</Text>
        {actuelle ? <Actuel palette={p} /> : null}
      </View>
      {choisie ? <Coche palette={p} style={styles.cocheVignette} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  volet: { gap: 14 },
  entete: { gap: 6 },
  ligneTitre: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rond: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.4,
    borderRadius: 999,
  },
  titre: { fontFamily: POLICES.fraunces700, fontSize: 23, flex: 1 },
  aide: { fontFamily: POLICES.nunito400, fontSize: 14, lineHeight: 20 },
  liste: { flex: 1, marginHorizontal: -8 },
  contenuListe: { paddingHorizontal: 8, paddingTop: 4, paddingBottom: 10 },
  groupe: { gap: 12 },
  large: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
  },
  icone: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 19,
    borderBottomRightRadius: 15,
    borderBottomLeftRadius: 18,
  },
  textes: { flex: 1, minWidth: 0, gap: 2 },
  ligneNom: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  nom: { fontFamily: POLICES.nunito800, fontSize: 15 },
  texteAide: { fontFamily: POLICES.nunito600, fontSize: 13, lineHeight: 18 },
  etiquette: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  texteEtiquette: { fontFamily: POLICES.nunito800, fontSize: 11 },
  coche: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1.6,
  },
  grille: { gap: 14, paddingTop: 2 },
  rangee: { flexDirection: 'row', gap: 14 },
  vide: { flex: 1 },
  vignetteTuile: { flex: 1, minWidth: 0, padding: 8, gap: 6 },
  vignette: {
    height: HAUTEUR_VIGNETTE,
    overflow: 'hidden',
    borderWidth: 1,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 18,
    borderBottomRightRadius: 16,
    borderBottomLeftRadius: 19,
  },
  ligneVignette: {
    minHeight: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    paddingHorizontal: 4,
  },
  cocheVignette: { position: 'absolute', top: 9, right: 9 },
});
