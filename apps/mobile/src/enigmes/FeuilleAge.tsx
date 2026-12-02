import {
  enigmesPourAge,
  libelleVoirEnigmes,
  type AgeGroupe,
  type Enigme,
  type Palette,
} from '@animpartner/shared';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  AccessibilityInfo,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  findNodeHandle,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';

import { useIdSvg } from '@/svg/useIdSvg';
import { POLICES } from '@/theme/polices';

import { BoutonPrincipal, BoutonSecondaire } from './Boutons';
import { IconeCoche } from './icones';
import { Papier } from './Papier';
import { PASTILLES_PAR_LIGNE, libelleAge, pastillesAge, type Pastille } from './pastillesAge';

/** Voile derrière la feuille : la seule couleur fixe, pour ne pas ajouter de clé de palette. */
const VOILE = 'rgba(20, 18, 28, 0.5)';
const DUREE_MS = 260;
const DUREE_FONDU_MS = 160;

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
  const insets = useSafeAreaInsets();
  const { height: hauteurFenetre } = useWindowDimensions();
  const reduit = useReducedMotion();
  const [monte, setMonte] = useState(false);
  const [brouillon, setBrouillon] = useState<AgeGroupe>(age);
  const [taille, setTaille] = useState({ largeur: 0, hauteur: 0 });
  const progression = useSharedValue(0);
  const titre = useRef<ComponentRef<typeof Text>>(null);

  // Lue par la fin de l'animation de fermeture : une réouverture entre-temps l'annule.
  const ouvertRef = useRef(ouvert);

  const termine = () => {
    if (ouvertRef.current) return;
    setMonte(false);
    onFermee();
  };

  /* eslint-disable react-hooks/set-state-in-effect -- l'ouverture réinitialise le brouillon */
  useEffect(() => {
    ouvertRef.current = ouvert;
    if (ouvert) {
      setBrouillon(age);
      setMonte(true);
      progression.set(
        withTiming(1, {
          duration: reduit ? DUREE_FONDU_MS : DUREE_MS,
          easing: Easing.out(Easing.cubic),
        }),
      );
      // Le focus du lecteur d'écran va sur le titre, une fois la feuille affichée.
      const minuteur = setTimeout(() => {
        const noeud = titre.current ? findNodeHandle(titre.current) : null;
        if (noeud) AccessibilityInfo.setAccessibilityFocus(noeud);
      }, 300);
      return () => clearTimeout(minuteur);
    }
    // Rien à fermer tant que la feuille n'a jamais été ouverte.
    if (!monte) return;
    progression.set(
      withTiming(
        0,
        { duration: reduit ? DUREE_FONDU_MS : DUREE_MS, easing: Easing.in(Easing.cubic) },
        (fini) => {
          if (fini) runOnJS(termine)();
        },
      ),
    );
    // Seule l'ouverture ou la fermeture relance l'animation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvert]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const styleVoile = useAnimatedStyle(() => ({ opacity: progression.get() }));
  const styleFeuille = useAnimatedStyle(() =>
    reduit
      ? { opacity: progression.get() }
      : { transform: [{ translateY: (1 - progression.get()) * hauteurFenetre }] },
  );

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
    <Modal
      testID="modale-age"
      visible={monte}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onFermer}
    >
      <View style={styles.racine}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: VOILE }, styleVoile]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fermer sans changer l’âge"
            onPress={onFermer}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.feuille,
            { backgroundColor: p.recto, boxShadow: `0px -12px 40px ${p.ombre}` },
            styleFeuille,
          ]}
          onLayout={(e) =>
            setTaille({
              largeur: e.nativeEvent.layout.width,
              hauteur: e.nativeEvent.layout.height,
            })
          }
        >
          {taille.largeur > 0 ? (
            <FondFeuille palette={p} largeur={taille.largeur} hauteur={taille.hauteur} />
          ) : null}

          <View style={[styles.contenu, { paddingBottom: 16 + insets.bottom }]}>
            <Svg
              width={46}
              height={8}
              viewBox="0 0 46 8"
              fill="none"
              style={styles.poignee}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <Path
                d="M3 4.6Q12 2.6 23 4T43 3.4"
                stroke={p.trait}
                strokeOpacity={0.32}
                strokeWidth={4.4}
                strokeLinecap="round"
              />
            </Svg>

            <View style={styles.entete}>
              <View style={styles.ligneTitre}>
                <Text
                  ref={titre}
                  accessibilityRole="header"
                  style={[styles.titre, { color: p.encre }]}
                >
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
                  <Text
                    style={[styles.texteTousAges, { color: tousAges ? p.bouton_texte : p.lien }]}
                  >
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
          </View>
        </Animated.View>
      </View>
    </Modal>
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

/** Hachures du papier et contour ondulé en deux passes, comme dans les maquettes. */
function FondFeuille({
  palette: p,
  largeur,
  hauteur,
}: {
  palette: Palette;
  largeur: number;
  hauteur: number;
}) {
  const ids = useIdSvg('feuille-age');
  const k = largeur / 390;
  const x = (v: number) => +(v * k).toFixed(2);
  const contour =
    `M0.9 ${hauteur}V31Q0.9 1.6 30.5 1.4Q${x(120)} 0.6 ${x(205)} 1.8T${x(364)} 1.3` +
    `Q${x(389.1)} 1.5 ${x(389.1)} 27V${hauteur}`;
  return (
    <Svg
      width={largeur}
      height={hauteur}
      fill="none"
      style={StyleSheet.absoluteFill}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Defs>
        <Pattern id={`${ids}-h`} width={11} height={4.4} patternUnits="userSpaceOnUse">
          <Path d="M-1 2.2h13" stroke={p.recto_hach} strokeWidth={1.4} strokeLinecap="round" />
        </Pattern>
        <Pattern
          id={`${ids}-d`}
          width={11}
          height={4.6}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-38)"
        >
          <Path d="M-1 2.3h13" stroke={p.recto_hach} strokeWidth={1.3} strokeLinecap="round" />
        </Pattern>
      </Defs>
      <Rect
        width={largeur}
        height={hauteur}
        fill={`url(#${ids}-h)`}
        opacity={p.recto_hach_op * 0.7}
      />
      <Rect
        width={largeur}
        height={Math.min(150, hauteur)}
        fill={`url(#${ids}-d)`}
        opacity={p.recto_hach_op * 0.55}
      />
      <Path
        d={contour}
        stroke={p.trait}
        strokeOpacity={p.trait_op}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <Path
        d={contour}
        transform="translate(1.2 1.5)"
        stroke={p.ombre_bouton}
        strokeWidth={1}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  racine: { flex: 1, justifyContent: 'flex-end' },
  feuille: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 26,
    overflow: 'hidden',
  },
  contenu: { paddingTop: 12, paddingHorizontal: 20, gap: 16 },
  poignee: { alignSelf: 'center' },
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
