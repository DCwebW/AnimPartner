import type { Palette } from '@animpartner/shared';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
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
import { apresAffichage } from '@/transitions/apresAffichage';

/** Voile derrière la feuille : la seule couleur fixe, pour ne pas ajouter de clé de palette. */
const VOILE = 'rgba(20, 18, 28, 0.5)';
const DUREE_MS = 320;
/** L'ombre dépasse au-dessus de la feuille : elle part elle aussi de sous l'écran. */
const DEBORD_OMBRE = 40;
const DUREE_FONDU_MS = 160;

type Props = {
  palette: Palette;
  ouvert: boolean;
  /** Touche du voile, retour Android : demande la fermeture. */
  onFermer: () => void;
  /** La feuille est complètement fermée : le focus peut revenir au bouton d'origine. */
  onFermee: () => void;
  /** La feuille a fini de monter : le moment de préparer ce qui coûte à dessiner. */
  onOuverte?: () => void;
  libelleVoile: string;
  testID: string;
  /** Le focus du lecteur d'écran va sur ce nœud une fois la feuille affichée. */
  refFocus?: { current: unknown };
  /** Remplace le retour Android par défaut (la fermeture). */
  surRetourAndroid?: () => void;
  children: ReactNode;
};

/**
 * Voile et feuille modale qui monte du bas, communs aux feuilles de l'écran d'énigme
 * (filtre par âge, paramètres) : coins 30 / 26 px, papier hachuré, poignée, contour crayonné.
 * Le contenu n'existe que pendant que la feuille est montée : son état repart à chaque ouverture.
 */
export function FeuilleModale({
  palette: p,
  ouvert,
  onFermer,
  onFermee,
  onOuverte,
  libelleVoile,
  testID,
  refFocus,
  surRetourAndroid,
  children,
}: Props) {
  const insets = useSafeAreaInsets();
  const { height: hauteurFenetre } = useWindowDimensions();
  const reduit = useReducedMotion();
  const [monte, setMonte] = useState(false);
  const [taille, setTaille] = useState({ largeur: 0, hauteur: 0 });
  const progression = useSharedValue(0);

  // Lue par la fin de l'animation de fermeture : une réouverture entre-temps l'annule.
  const ouvertRef = useRef(ouvert);

  const termine = () => {
    if (ouvertRef.current) return;
    setMonte(false);
    onFermee();
  };

  const signalerOuverte = () => {
    if (ouvertRef.current) onOuverte?.();
  };

  /* eslint-disable react-hooks/set-state-in-effect -- l'ouverture monte la feuille */
  useEffect(() => {
    ouvertRef.current = ouvert;
    if (ouvert) {
      if (!monte) {
        // L'effet repasse une fois la feuille montée, et la fait alors monter à l'écran.
        setMonte(true);
        return;
      }
      const annuler = apresAffichage(() =>
        progression.set(
          withTiming(
            1,
            { duration: reduit ? DUREE_FONDU_MS : DUREE_MS, easing: Easing.out(Easing.cubic) },
            (fini) => {
              if (fini) runOnJS(signalerOuverte)();
            },
          ),
        ),
      );
      // Le focus du lecteur d'écran va sur le titre, une fois la feuille affichée.
      const minuteur = setTimeout(() => {
        const noeud = refFocus?.current ? findNodeHandle(refFocus.current as never) : null;
        if (noeud) AccessibilityInfo.setAccessibilityFocus(noeud);
      }, 400);
      return () => {
        annuler();
        clearTimeout(minuteur);
      };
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
    // Seuls l'ouverture, le montage et la fermeture relancent l'animation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvert, monte]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const styleVoile = useAnimatedStyle(() => ({ opacity: progression.get() }));
  // La feuille part juste sous l'écran : partie de plus loin, elle y entrerait déjà lancée.
  const course = taille.hauteur > 0 ? taille.hauteur + DEBORD_OMBRE : hauteurFenetre;
  const styleFeuille = useAnimatedStyle(() => {
    const avance = progression.get();
    if (reduit) return { opacity: avance };
    // Avant le départ, hors écran quelle que soit la mesure, qui peut encore changer.
    return { transform: [{ translateY: avance === 0 ? hauteurFenetre : (1 - avance) * course }] };
  });

  return (
    <Modal
      testID={testID}
      visible={monte}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={surRetourAndroid ?? onFermer}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.racine}
      >
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: VOILE }, styleVoile]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={libelleVoile}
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
            {children}
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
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
  const ids = useIdSvg('feuille');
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
});
