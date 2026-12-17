import {
  enigmesPourAge,
  libelleVoirEnigmes,
  type AgeGroupe,
  type Enigme,
  type Palette,
} from '@animpartner/shared';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { POLICES } from '@/theme/polices';

import { BoutonPrincipal, BoutonSecondaire } from './Boutons';
import { FeuilleModale } from './FeuilleModale';
import { IconeCoche } from './icones';
import { Papier } from './Papier';
import { PASTILLES_PAR_LIGNE, libelleAge, pastillesAge, type Pastille } from './pastillesAge';

type Props = {
  palette: Palette;
  /** Énigmes proposées : le bouton compte celles du brouillon. */
  enigmes: readonly Enigme[];
  /** Âge réglé : le brouillon repart de lui à chaque ouverture. */
  age: AgeGroupe;
  ouvert: boolean;
  onValider: (age: AgeGroupe) => void;
  onFermer: () => void;
  /** La feuille est complètement fermée : le focus peut revenir à l'entonnoir. */
  onFermee: () => void;
};

/**
 * Feuille modale qui monte du bas : l'animateur choisit l'âge du plus jeune du groupe.
 * La sélection est un brouillon, appliqué seulement à la validation.
 */
export function FeuilleAge({
  palette: p,
  enigmes,
  age,
  ouvert,
  onValider,
  onFermer,
  onFermee,
}: Props) {
  const [brouillon, setBrouillon] = useState<AgeGroupe>(age);
  const titre = useRef<ComponentRef<typeof Text>>(null);

  // Le brouillon repart de l'âge réglé à chaque ouverture.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (ouvert) setBrouillon(age);
    // Seule l'ouverture le réinitialise.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvert]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const nombre = enigmesPourAge(enigmes, brouillon).length;
  const libelle = libelleVoirEnigmes(nombre, brouillon);
  const choisir = (a: number) => setBrouillon((b) => (b === a ? null : a));
  const lignes: Pastille[][] = [];
  const pastilles = pastillesAge();
  for (let i = 0; i < pastilles.length; i += PASTILLES_PAR_LIGNE) {
    lignes.push(pastilles.slice(i, i + PASTILLES_PAR_LIGNE));
  }
  const tousAges = brouillon === null;

  return (
    <FeuilleModale
      testID="modale-age"
      palette={p}
      ouvert={ouvert}
      onFermer={onFermer}
      onFermee={onFermee}
      libelleVoile="Fermer sans changer l’âge"
      refFocus={titre}
    >
      <View style={styles.entete}>
        <View style={styles.ligneTitre}>
          <Text ref={titre} accessibilityRole="header" style={[styles.titre, { color: p.encre }]}>
            Âge du plus jeune
          </Text>
          <Pressable
            accessibilityRole="radio"
            accessibilityLabel="Tous âges"
            accessibilityState={{ checked: tousAges }}
            onPress={() => setBrouillon(null)}
            style={[
              styles.tousAges,
              {
                backgroundColor: tousAges ? p.bouton : p.recto,
                borderColor: p.engrenage_bord,
                boxShadow: `1px 1.5px 0px ${p.ombre_bouton}`,
              },
            ]}
          >
            <Text style={[styles.texteTousAges, { color: tousAges ? p.bouton_texte : p.lien }]}>
              Tous âges
            </Text>
          </Pressable>
        </View>
        <Text style={[styles.aide, { color: p.encre2 }]}>
          Les énigmes conviendront aussi à l’enfant le plus jeune du groupe.
        </Text>
      </View>

      <Filet palette={p} />

      <View
        testID="grille-age"
        accessibilityRole="radiogroup"
        accessibilityLabel="Âge du plus jeune"
        style={styles.grille}
      >
        {lignes.map((ligne) => (
          <View key={ligne[0]!.age} style={styles.ligne}>
            {ligne.map((pastille) => (
              <PastilleAge
                key={pastille.age}
                palette={p}
                pastille={pastille}
                choisie={brouillon === pastille.age}
                onPress={() => choisir(pastille.age)}
              />
            ))}
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <BoutonPrincipal
          palette={p}
          libelle={libelle}
          disabled={nombre === 0}
          icone={nombre === 0 ? null : <IconeCoche taille={20} couleur={p.bouton_texte} />}
          onPress={() => onValider(brouillon)}
        />
        <BoutonSecondaire palette={p} libelle="Annuler" icone={null} onPress={onFermer} />
      </View>
    </FeuilleModale>
  );
}

function PastilleAge({
  palette: p,
  pastille,
  choisie,
  onPress,
}: {
  palette: Palette;
  pastille: Pastille;
  choisie: boolean;
  onPress: () => void;
}) {
  const [hg, hd, bd, bg] = pastille.rayons;
  const couleur = choisie ? p.bouton_texte : p.encre;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={libelleAge(pastille.age)}
      accessibilityState={{ checked: choisie }}
      onPress={onPress}
      style={[
        styles.pastille,
        {
          backgroundColor: choisie ? p.bouton : p.feuille,
          borderColor: p.engrenage_bord,
          borderTopLeftRadius: hg,
          borderTopRightRadius: hd,
          borderBottomRightRadius: bd,
          borderBottomLeftRadius: bg,
          boxShadow: `1px 1.5px 0px ${p.ombre_bouton}`,
          transform: [{ rotate: `${pastille.angle}deg` }],
        },
      ]}
    >
      {choisie ? null : <Papier palette={p} />}
      <Text style={[styles.nombre, { color: couleur }]}>{pastille.age}</Text>
      <Text style={[styles.ans, { color: couleur }]}>ans</Text>
    </Pressable>
  );
}

/** Filet ondulé sous le titre. */
function Filet({ palette: p }: { palette: Palette }) {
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
        d="M1 3.4Q44 1.6 88 3T176 2.8T264 3.6T349 2.6"
        stroke={p.trait}
        strokeOpacity={0.3}
        strokeWidth={1.3}
        strokeLinecap="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  entete: { gap: 6 },
  ligneTitre: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  titre: { fontFamily: POLICES.fraunces700, fontSize: 23, flexShrink: 1 },
  aide: { fontFamily: POLICES.nunito400, fontSize: 14, lineHeight: 20 },
  tousAges: {
    minHeight: 48,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderWidth: 1.4,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 22,
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 23,
  },
  texteTousAges: { fontFamily: POLICES.nunito700, fontSize: 14 },
  grille: { gap: 12, paddingVertical: 2 },
  ligne: { flexDirection: 'row', gap: 10 },
  pastille: {
    flex: 1,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    borderWidth: 1.4,
    overflow: 'hidden',
  },
  nombre: { fontFamily: POLICES.fraunces700, fontSize: 22, lineHeight: 24 },
  ans: { fontFamily: POLICES.nunito700, fontSize: 12, lineHeight: 14 },
  actions: { gap: 4, paddingTop: 4 },
});
