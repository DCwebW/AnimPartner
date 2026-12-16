import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Pattern, Rect } from 'react-native-svg';

import { useIdSvg } from '@/svg/useIdSvg';

import {
  angleDePoele,
  CREPE,
  ETOILES,
  etatSaut,
  etatVapeur,
  NUAGES,
  POELE,
  POUDRE,
  POUDRE_COUCHE,
  SCINTILLEMENT,
  VAPEUR_DUREE,
  VAPEURS,
} from './chandeleur';
import { HAUTEUR_BANDEAU, LARGEUR_BANDEAU } from './dimensions';
import { aller, entre } from './noel';
import { Piece } from './Piece';
import { useAnimationsActives, useBoucle } from './useBoucle';

// Scène de la Chandeleur : ciel menthe, collines pâles, poêle d'où saute une crêpe, pile de
// crêpes, citron, sucrier, pot de confiture et guirlande de fanions. Reprise de
// design/propositions/04-chandeleur/bandeau.html. Le décor est fixe (plusieurs couches Svg) ;
// chaque élément animé vit dans sa propre petite vue, déplacée par transformation et opacité
// sur le thread de l'interface : le décor ne se redessine jamais. Avec la réduction des
// animations du système, rien ne bouge (planche avec prefers-reduced-motion).

type Props = {
  /** Largeur affichée ; la hauteur suit en gardant les proportions de la planche. */
  largeur: number;
};

// ease-in-out CSS : cubic-bezier(.42, 0, .58, 1) ; ease-out CSS : cubic-bezier(0, 0, .58, 1).
const ease = Easing.bezier(0.42, 0, 0.58, 1).factory();
const easeOut = Easing.bezier(0, 0, 0.58, 1).factory();

const ENCRE = '#4A3F36';
const CREME = '#FFFBE6';
const BLANC = '#FFFFFF';
const OR = '#F2C14E';
const ORANGE = '#D9552B';
const TURQUOISE = '#2F7F86';
const CREPE_CLAIR = '#EDB35E';
const CREPE_FONCEE = '#E3A24B';

const REMONTEE = 26;

function EtoileAnimee({ k, i, actif }: { k: number; i: number; actif: boolean }) {
  const e = ETOILES[i]!;
  const phase = useBoucle(e.duree * 2, e.delai, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = ease(aller(phase.value));
    return {
      opacity: entre(1, SCINTILLEMENT.opaciteFin, u),
      transform: [{ scale: entre(1, SCINTILLEMENT.echelleFin, u) }],
    };
  });
  const c = 7;
  return (
    <Piece
      k={k}
      x={e.x - c}
      y={e.y - c}
      l={2 * c}
      h={2 * c}
      origine={[c, c]}
      style={style}
      testID={`chandeleur-etoile-${i}`}
    >
      <Path
        d={`M${e.x} ${e.y - 5}L${e.x + 1.5} ${e.y - 1.5}L${e.x + 5} ${e.y}L${e.x + 1.5} ${e.y + 1.5}L${e.x} ${e.y + 5}L${e.x - 1.5} ${e.y + 1.5}L${e.x - 5} ${e.y}L${e.x - 1.5} ${e.y - 1.5}Z`}
        fill={CREME}
      />
    </Piece>
  );
}

const NUAGE = 'h56a10 10 0 0 0 0-20a14 14 0 0 0-26-4a12 12 0 0 0-30 6a9 9 0 0 0 0 18z';

function NuageAnime({ k, i, actif }: { k: number; i: number; actif: boolean }) {
  const n = NUAGES[i]!;
  const phase = useBoucle(n.duree * 2, n.delai, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = ease(aller(phase.value));
    return { transform: [{ translateX: entre(-n.derive, n.derive, u) * k }] };
  });
  // Nuage 0 : départ (40, 58) ; nuage 1 : départ (235, 40). Le dessin tient dans 80 × 40.
  const y = i === 0 ? 58 : 40;
  const d = `M${n.x} ${y}${NUAGE}`;
  return (
    <Piece
      k={k}
      x={n.x - 34}
      y={y - 48}
      l={110}
      h={56}
      origine={[55, 28]}
      style={style}
      testID={`chandeleur-nuage-${i}`}
    >
      <Path d={d} fill={BLANC} opacity={0.92} />
      <Path d={d} stroke={ENCRE} strokeWidth={1.1} strokeOpacity={0.4} />
    </Piece>
  );
}

function VapeurAnimee({ k, i, actif }: { k: number; i: number; actif: boolean }) {
  const v = VAPEURS[i]!;
  const phase = useBoucle(VAPEUR_DUREE, v.delai, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const e = etatVapeur(phase.value, easeOut);
    return {
      opacity: e.opacite,
      transform: [{ translateY: e.decalage * k }, { scale: e.echelle }],
    };
  });
  const y = v.y - REMONTEE;
  return (
    <Piece
      k={k}
      x={v.x - 8}
      y={y - 14}
      l={20}
      h={20}
      origine={[8, 14]}
      style={style}
      testID={`chandeleur-vapeur-${i}`}
    >
      <Circle cx={v.x} cy={y} r={5} fill={BLANC} opacity={0.85} />
      <Circle cx={v.x + 4} cy={y - 8} r={4} fill={BLANC} opacity={0.7} />
    </Piece>
  );
}

function PoeleAnimee({ k, actif }: { k: number; actif: boolean }) {
  const phase = useBoucle(POELE.duree, 0, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    return { transform: [{ rotate: `${angleDePoele(phase.value, ease)}deg` }] };
  });
  const y = POELE.y - REMONTEE;
  return (
    <Piece
      k={k}
      x={58}
      y={y - 14}
      l={124}
      h={30}
      origine={[POELE.x - 58, 14]}
      style={style}
      testID="chandeleur-poele"
    >
      <G transform={`translate(0 ${-REMONTEE})`}>
        <Ellipse cx={96} cy={128} rx={34} ry={9} fill="#5A5048" />
        <Ellipse
          cx={96}
          cy={128}
          rx={34}
          ry={9}
          stroke={ENCRE}
          strokeWidth={1.3}
          strokeOpacity={0.7}
        />
        <Ellipse cx={96} cy={126} rx={30} ry={7} fill="#7A6E64" />
        <Path d="M130 127L176 122" stroke="#8A4A38" strokeWidth={7} strokeLinecap="round" />
        <Path
          d="M130 127L176 122"
          stroke={ENCRE}
          strokeWidth={1}
          strokeOpacity={0.5}
          strokeLinecap="round"
        />
      </G>
    </Piece>
  );
}

function CrepeQuiSaute({ k, actif }: { k: number; actif: boolean }) {
  const phase = useBoucle(CREPE.duree, 0, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const e = etatSaut(phase.value, ease);
    return { transform: [{ translateY: e.decalage * k }, { rotate: `${e.degres}deg` }] };
  });
  const y = CREPE.y - REMONTEE;
  return (
    <Piece
      k={k}
      x={CREPE.x - 28}
      y={y - 9}
      l={56}
      h={18}
      origine={[28, 9]}
      style={style}
      testID="chandeleur-crepe"
    >
      <Ellipse cx={96} cy={y} rx={25} ry={7} fill={CREPE_CLAIR} />
      <Ellipse cx={96} cy={y} rx={25} ry={7} stroke={ENCRE} strokeWidth={1.2} strokeOpacity={0.6} />
      <Path d={`M80 ${y}q8-3 16 0t16 0`} stroke="#C47F27" strokeWidth={1.3} strokeLinecap="round" />
    </Piece>
  );
}

function Poudre({ k, actif }: { k: number; actif: boolean }) {
  const phase = useBoucle(POUDRE.duree, 0, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    return { transform: [{ translateY: phase.value * POUDRE.distance * k }] };
  });
  const couche = (decalage: number) =>
    POUDRE_COUCHE.map((g, i) => (
      <Circle key={`${decalage}-${i}`} cx={g.x} cy={g.y + decalage} r={1.8} fill={g.couleur} />
    ));
  // Deux couches, la seconde 200 px plus haut : au bout de la chute, elle prend la place de la première.
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          left: 0,
          top: -POUDRE.distance * k,
          width: LARGEUR_BANDEAU * k,
          height: 2 * POUDRE.distance * k,
        },
        style,
      ]}
      testID="chandeleur-poudre"
    >
      <Svg
        width={LARGEUR_BANDEAU * k}
        height={2 * POUDRE.distance * k}
        viewBox={`0 ${-POUDRE.distance} ${LARGEUR_BANDEAU} ${2 * POUDRE.distance}`}
        fill="none"
      >
        {couche(0)}
        {couche(-POUDRE.distance)}
      </Svg>
    </Animated.View>
  );
}

// [x du bord gauche, y du bord gauche, couleur]
const FANIONS: readonly (readonly [number, number, string])[] = [
  [6, 9.9, ORANGE],
  [50, 17.2, OR],
  [94, 22.4, CREME],
  [138, 25.6, TURQUOISE],
  [182, 26.8, ORANGE],
  [226, 26.0, OR],
  [270, 23.1, CREME],
  [314, 18.3, TURQUOISE],
  [358, 11.4, ORANGE],
];

const SOL = 'M0 150c40-4 80 2 130-1 50-3 90 3 140 0 50-3 90 2 120 1v50H0z';
const LIGNE_SOL = 'M0 150c40-4 80 2 130-1 50-3 90 3 140 0 50-3 90 2 120 1';
const COLLINES = 'M0 132C40 112 90 110 140 126C190 108 250 108 300 124C340 112 370 114 390 122';
// Ordonnées des crêpes de la pile, de bas en haut, avec leur abscisse (194 ou 196).
const PILE: readonly (readonly [number, number, string])[] = [
  [194, 152, CREPE_CLAIR],
  [196, 145, CREPE_FONCEE],
  [194, 138, CREPE_CLAIR],
  [196, 131, CREPE_FONCEE],
  [194, 124, CREPE_CLAIR],
  [196, 117, CREPE_FONCEE],
];

export function BandeauChandeleur({ largeur }: Props) {
  const p = useIdSvg('chandeleur');
  const actif = useAnimationsActives();
  const k = largeur / LARGEUR_BANDEAU;
  const hauteur = (largeur * HAUTEUR_BANDEAU) / LARGEUR_BANDEAU;
  const couche = {
    width: largeur,
    height: hauteur,
    viewBox: `0 0 ${LARGEUR_BANDEAU} ${HAUTEUR_BANDEAU}`,
    fill: 'none' as const,
  };
  const masque = {
    accessibilityElementsHidden: true,
    importantForAccessibility: 'no-hide-descendants' as const,
  };

  return (
    <View
      style={{ width: largeur, height: hauteur, overflow: 'hidden' }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {/* Couche 1 : ciel menthe hachuré et soleil pâle, derrière les nuages et les étoiles. */}
      <Svg {...couche} {...masque} style={StyleSheet.absoluteFill} testID="bandeau-chandeleur">
        <Defs>
          <Pattern id={`${p}-ciel-h`} width={10} height={3.6} patternUnits="userSpaceOnUse">
            <Path d="M-1 1.8h12" stroke="#9FD0CB" strokeWidth={1.6} strokeLinecap="round" />
          </Pattern>
          <Pattern
            id={`${p}-ciel-d`}
            width={10}
            height={4}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(38)"
          >
            <Path d="M-1 2h12" stroke="#A9D6D1" strokeWidth={1.5} strokeLinecap="round" />
          </Pattern>
        </Defs>
        <Rect width={390} height={200} fill="#BFE3E0" />
        <Rect width={390} height={200} fill={`url(#${p}-ciel-h)`} opacity={0.4} />
        <Rect width={390} height={150} fill={`url(#${p}-ciel-d)`} opacity={0.3} />
        <Circle cx={335} cy={62} r={24} fill="#FFF3C4" />
        <Circle cx={335} cy={62} r={24} stroke={ENCRE} strokeWidth={1.2} strokeOpacity={0.45} />
      </Svg>
      {NUAGES.map((_, i) => (
        <NuageAnime key={`n${i}`} k={k} i={i} actif={actif} />
      ))}
      {ETOILES.map((_, i) => (
        <EtoileAnimee key={`e${i}`} k={k} i={i} actif={actif} />
      ))}
      {/* Couche 2 : collines, sol clair et ligne d'horizon. */}
      <Svg {...couche} {...masque} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <Pattern id={`${p}-sol-h`} width={11} height={4.2} patternUnits="userSpaceOnUse">
            <Path d="M-1 2.1h13" stroke="#E8CFA0" strokeWidth={1.4} strokeLinecap="round" />
          </Pattern>
          <ClipPath id={`${p}-zone-sol`}>
            <Path d={SOL} />
          </ClipPath>
        </Defs>
        <Path d={`${COLLINES}V150H0Z`} fill="#CBE7C2" />
        <Path
          d={COLLINES}
          stroke={ENCRE}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeOpacity={0.5}
        />
        <Path d={SOL} fill="#FFF3D6" />
        <G clipPath={`url(#${p}-zone-sol)`}>
          <Rect y={148} width={390} height={52} fill={`url(#${p}-sol-h)`} opacity={0.5} />
        </G>
        <Path
          d={LIGNE_SOL}
          stroke={ENCRE}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeOpacity={0.5}
        />
      </Svg>
      {/* Couche 3 : pile de crêpes, citron, pot de confiture et sucrier (remontés de 26 px). */}
      <Svg {...couche} {...masque} style={StyleSheet.absoluteFill} pointerEvents="none">
        <G transform={`translate(0 ${-REMONTEE})`}>
          <G transform="translate(0 -20)">
            {PILE.map(([x, y, fond]) => (
              <G key={y}>
                <Ellipse cx={x} cy={y} rx={38} ry={9} fill={fond} />
                <Ellipse
                  cx={x}
                  cy={y}
                  rx={38}
                  ry={9}
                  stroke={ENCRE}
                  strokeWidth={1.2}
                  strokeOpacity={0.55}
                />
              </G>
            ))}
            <Path
              d="M178 111l4-4 4 4-4 4z"
              fill={OR}
              stroke={ENCRE}
              strokeWidth={1}
              strokeOpacity={0.6}
            />
            <Ellipse cx={195} cy={110} rx={9} ry={3} fill={OR} />
            <Ellipse
              cx={195}
              cy={110}
              rx={9}
              ry={3}
              stroke={ENCRE}
              strokeWidth={1}
              strokeOpacity={0.55}
            />
          </G>
          <Circle cx={268} cy={132} r={14} fill="#F6DC4E" />
          <Circle cx={268} cy={132} r={14} stroke={ENCRE} strokeWidth={1.3} strokeOpacity={0.6} />
          <Circle cx={268} cy={132} r={9} stroke="#C9A227" strokeWidth={1.2} />
          <Path
            d="M268 123v18M259 132h18M261.5 125.5l13 13M274.5 125.5l-13 13"
            stroke="#C9A227"
            strokeWidth={1}
            strokeLinecap="round"
          />
          <Path
            d="M300 140V112q0-6 6-6h14q6 0 6 6v28z"
            fill={BLANC}
            stroke={ENCRE}
            strokeWidth={1.3}
            strokeOpacity={0.6}
            strokeLinejoin="round"
          />
          <Rect x={300} y={116} width={26} height={14} fill={ORANGE} opacity={0.9} />
          <Path
            d="M304 106h18"
            stroke={ENCRE}
            strokeWidth={1.3}
            strokeOpacity={0.6}
            strokeLinecap="round"
          />
          <Rect
            x={333}
            y={120}
            width={26}
            height={20}
            rx={3}
            fill={OR}
            stroke={ENCRE}
            strokeWidth={1.3}
            strokeOpacity={0.6}
          />
          <Path d="M333 124h26" stroke={ENCRE} strokeOpacity={0.4} />
        </G>
      </Svg>
      <PoeleAnimee k={k} actif={actif} />
      <CrepeQuiSaute k={k} actif={actif} />
      {VAPEURS.map((_, i) => (
        <VapeurAnimee key={`v${i}`} k={k} i={i} actif={actif} />
      ))}
      {/* Couche 4 : guirlande de fanions. */}
      <Svg {...couche} {...masque} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Path
          d="M-4 8Q195 30 394 6"
          stroke={ENCRE}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeOpacity={0.6}
        />
        {FANIONS.map(([x, y, fond], i) => (
          <Path
            key={i}
            d={`M${x} ${y}L${x + 16} ${y - 1}L${x + 8} ${y + 17}Z`}
            fill={fond}
            stroke={ENCRE}
            strokeWidth={1}
            strokeOpacity={0.6}
            strokeLinejoin="round"
          />
        ))}
      </Svg>
      <Poudre k={k} actif={actif} />
    </View>
  );
}
