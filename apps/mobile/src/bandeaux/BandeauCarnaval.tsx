import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, G, Path, Pattern, Rect } from 'react-native-svg';

import { useIdSvg } from '@/svg/useIdSvg';

import {
  angleDeMasque,
  BALLON,
  BALLONS,
  CONFETTIS,
  CONFETTIS_COUCHE,
  ETOILES,
  MASQUE,
  NUAGE,
  SCINTILLEMENT,
  SERPENTIN,
  SERPENTINS,
} from './carnaval';
import { HAUTEUR_BANDEAU, LARGEUR_BANDEAU } from './dimensions';
import { aller, entre } from './noel';
import { Piece } from './Piece';
import { useAnimationsActives, useBoucle } from './useBoucle';

// Scène du Carnaval : ciel rose hachuré, collines lilas, deux ballons, un masque sur son
// bâton, un chapeau pointu, deux serpentins, une guirlande de fanions et des confettis.
// Reprise de design/propositions/05-carnaval/bandeau.html. Le décor est fixe (plusieurs
// couches Svg) ; chaque élément animé vit dans sa propre petite vue, déplacée par
// transformation et opacité sur le thread de l'interface : le décor ne se redessine jamais.
// Avec la réduction des animations du système, rien ne bouge.

type Props = {
  /** Largeur affichée ; la hauteur suit en gardant les proportions de la planche. */
  largeur: number;
};

// ease-in-out CSS : cubic-bezier(.42, 0, .58, 1).
const ease = Easing.bezier(0.42, 0, 0.58, 1).factory();

const ENCRE = '#4A3F36';
const CREME = '#FFFBE6';
const BLANC = '#FFFFFF';
const OR = '#F2C14E';
const FRAMBOISE = '#E0457B';
const VIOLET = '#7B5CC4';
const TURQUOISE = '#3FA7A0';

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
      testID={`carnaval-etoile-${i}`}
    >
      <Path
        d={`M${e.x} ${e.y - 5}L${e.x + 1.5} ${e.y - 1.5}L${e.x + 5} ${e.y}L${e.x + 1.5} ${e.y + 1.5}L${e.x} ${e.y + 5}L${e.x - 1.5} ${e.y + 1.5}L${e.x - 5} ${e.y}L${e.x - 1.5} ${e.y - 1.5}Z`}
        fill={CREME}
      />
    </Piece>
  );
}

const FORME_NUAGE = 'h56a10 10 0 0 0 0-20a14 14 0 0 0-26-4a12 12 0 0 0-30 6a9 9 0 0 0 0 18z';

function NuageAnime({ k, actif }: { k: number; actif: boolean }) {
  const phase = useBoucle(NUAGE.duree * 2, 0, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = ease(aller(phase.value));
    return { transform: [{ translateX: entre(-NUAGE.derive, NUAGE.derive, u) * k }] };
  });
  const d = `M${NUAGE.x} ${NUAGE.y}${FORME_NUAGE}`;
  return (
    <Piece
      k={k}
      x={NUAGE.x - 34}
      y={NUAGE.y - 48}
      l={110}
      h={56}
      origine={[55, 28]}
      style={style}
      testID="carnaval-nuage"
    >
      <Path d={d} fill={BLANC} opacity={0.92} />
      <Path d={d} stroke={ENCRE} strokeWidth={1.1} strokeOpacity={0.4} />
    </Piece>
  );
}

// Les deux ballons : [x, y du nœud, couleur, tracé du ballon, nœud, ficelle, reflet] ; coordonnées
// d'avant la remontée de 26 px, que `G` applique.
const DESSINS_BALLON = [
  {
    couleur: FRAMBOISE,
    corps: 'M70 130C58 118 56 94 70 88C84 94 82 118 70 130Z',
    noeud: 'M70 130l-3 5h6z',
    ficelle: 'M70 135C66 146 74 152 70 164',
    reflet: 'M63 98q2-5 6-6',
    boite: { x: 50, y: 60, l: 40, h: 80 },
  },
  {
    couleur: OR,
    corps: 'M112 140C102 130 100 110 112 104C124 110 122 130 112 140Z',
    noeud: 'M112 140l-3 5h6z',
    ficelle: 'M112 145C108 154 116 158 112 168',
    reflet: 'M106 113q2-4 5-5',
    boite: { x: 92, y: 76, l: 40, h: 68 },
  },
] as const;

function BallonAnime({ k, i, actif }: { k: number; i: number; actif: boolean }) {
  const b = BALLONS[i]!;
  const dessin = DESSINS_BALLON[i]!;
  const phase = useBoucle(b.duree * 2, b.delai, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = ease(aller(phase.value));
    return {
      transform: [
        { translateY: entre(0, -BALLON.montee, u) * k },
        { rotate: `${entre(-BALLON.degres, BALLON.degres, u)}deg` },
      ],
    };
  });
  const { x, y, l, h } = dessin.boite;
  return (
    <Piece
      k={k}
      x={x}
      y={y}
      l={l}
      h={h}
      origine={[b.x - x, b.y - REMONTEE - y]}
      style={style}
      testID={`carnaval-ballon-${i}`}
    >
      <G transform={`translate(0 ${-REMONTEE})`}>
        <Path
          d={dessin.corps}
          fill={dessin.couleur}
          stroke={ENCRE}
          strokeWidth={1.3}
          strokeOpacity={0.6}
          strokeLinejoin="round"
        />
        <Path
          d={dessin.noeud}
          fill={dessin.couleur}
          stroke={ENCRE}
          strokeWidth={1}
          strokeOpacity={0.6}
        />
        <Path
          d={dessin.ficelle}
          stroke={ENCRE}
          strokeWidth={1.1}
          strokeOpacity={0.55}
          strokeLinecap="round"
        />
        <Path
          d={dessin.reflet}
          stroke={BLANC}
          strokeWidth={1.6}
          strokeLinecap="round"
          opacity={0.8}
        />
      </G>
    </Piece>
  );
}

function MasqueAnime({ k, actif }: { k: number; actif: boolean }) {
  const phase = useBoucle(MASQUE.duree, 0, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    return { transform: [{ rotate: `${angleDeMasque(phase.value, ease)}deg` }] };
  });
  return (
    <Piece
      k={k}
      x={140}
      y={22}
      l={112}
      h={76}
      origine={[MASQUE.x - 140, MASQUE.y - REMONTEE - 22]}
      style={style}
      testID="carnaval-masque"
    >
      <G transform={`translate(0 ${-REMONTEE})`}>
        <Path
          d="M155 96C160 82 180 80 195 90C210 80 230 82 235 96C238 112 222 120 212 114C205 110 200 106 195 106C190 106 185 110 178 114C168 120 152 112 155 96Z"
          fill={VIOLET}
          stroke={ENCRE}
          strokeWidth={1.4}
          strokeOpacity={0.65}
          strokeLinejoin="round"
        />
        <Path
          d="M165 100q8-8 17 0q-8 7-17 0zM208 100q8-8 17 0q-8 7-17 0z"
          fill="#FFF7E3"
          stroke={ENCRE}
          strokeWidth={1.1}
          strokeOpacity={0.6}
        />
        <Path
          d="M158 92q6-8 14-8M232 92q-6-8-14-8"
          stroke={OR}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        <Circle
          cx={195}
          cy={92}
          r={3.2}
          fill={OR}
          stroke={ENCRE}
          strokeWidth={1}
          strokeOpacity={0.6}
        />
        <Path
          d="M160 82L150 66M195 78V60M230 82L240 66"
          stroke={ENCRE}
          strokeWidth={1.1}
          strokeOpacity={0.5}
          strokeLinecap="round"
        />
        <Path
          d="M146 62C150 56 156 58 152 66zM191 56C195 50 201 52 197 61zM236 62C240 56 246 58 242 66z"
          fill={FRAMBOISE}
          stroke={ENCRE}
          strokeWidth={1}
          strokeOpacity={0.55}
          strokeLinejoin="round"
        />
      </G>
    </Piece>
  );
}

const DESSINS_SERPENTIN = [
  {
    couleur: TURQUOISE,
    d: 'M318 146C300 130 340 118 322 100C306 84 336 74 324 60',
    boite: { x: 296, y: 30, l: 50, h: 94 },
  },
  {
    couleur: OR,
    d: 'M352 146C338 134 366 124 354 110C344 98 364 90 356 76',
    boite: { x: 334, y: 46, l: 40, h: 78 },
  },
] as const;

function SerpentinAnime({ k, i, actif }: { k: number; i: number; actif: boolean }) {
  const s = SERPENTINS[i]!;
  const dessin = DESSINS_SERPENTIN[i]!;
  const phase = useBoucle(s.duree * 2, s.delai, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = ease(aller(phase.value));
    return {
      transform: [
        { rotate: `${entre(-SERPENTIN.degres, SERPENTIN.degres, u)}deg` },
        { scaleY: entre(1, SERPENTIN.echelleFin, u) },
      ],
    };
  });
  const { x, y, l, h } = dessin.boite;
  return (
    <Piece
      k={k}
      x={x}
      y={y}
      l={l}
      h={h}
      origine={[s.x - x, s.y - REMONTEE - y]}
      style={style}
      testID={`carnaval-serpentin-${i}`}
    >
      <G transform={`translate(0 ${-REMONTEE})`}>
        <Path d={dessin.d} stroke={dessin.couleur} strokeWidth={4} strokeLinecap="round" />
        <Path
          d={dessin.d}
          stroke={ENCRE}
          strokeWidth={1}
          strokeOpacity={0.4}
          strokeLinecap="round"
        />
      </G>
    </Piece>
  );
}

function Confettis({ k, actif }: { k: number; actif: boolean }) {
  const phase = useBoucle(CONFETTIS.duree, 0, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    return { transform: [{ translateY: phase.value * CONFETTIS.distance * k }] };
  });
  const couche = (decalage: number) =>
    CONFETTIS_COUCHE.map((c, i) =>
      c.forme === 'rond' ? (
        <Circle key={`${decalage}-${i}`} cx={c.x} cy={c.y + decalage} r={2} fill={c.couleur} />
      ) : (
        <Rect
          key={`${decalage}-${i}`}
          x={c.x}
          y={c.y + decalage}
          width={5}
          height={3}
          rx={0.6}
          fill={c.couleur}
          transform={`rotate(${c.degres} ${c.x} ${c.y + decalage})`}
        />
      ),
    );
  // Deux couches, la seconde 200 px plus haut : au bout de la chute, elle prend la place de la première.
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          left: 0,
          top: -CONFETTIS.distance * k,
          width: LARGEUR_BANDEAU * k,
          height: 2 * CONFETTIS.distance * k,
        },
        style,
      ]}
      testID="carnaval-confettis"
    >
      <Svg
        width={LARGEUR_BANDEAU * k}
        height={2 * CONFETTIS.distance * k}
        viewBox={`0 ${-CONFETTIS.distance} ${LARGEUR_BANDEAU} ${2 * CONFETTIS.distance}`}
        fill="none"
      >
        {couche(0)}
        {couche(-CONFETTIS.distance)}
      </Svg>
    </Animated.View>
  );
}

// [x du bord gauche, y du bord gauche, couleur]
const FANIONS: readonly (readonly [number, number, string])[] = [
  [6, 10.0, FRAMBOISE],
  [50, 13.2, OR],
  [94, 16.4, BLANC],
  [138, 19.6, TURQUOISE],
  [182, 22.8, VIOLET],
  [226, 22.8, FRAMBOISE],
  [270, 19.6, OR],
  [314, 16.4, BLANC],
  [358, 13.2, TURQUOISE],
];

const SOL = 'M0 150c40-4 80 2 130-1 50-3 90 3 140 0 50-3 90 2 120 1v50H0z';
const LIGNE_SOL = 'M0 150c40-4 80 2 130-1 50-3 90 3 140 0 50-3 90 2 120 1';
const COLLINES = 'M0 132C40 112 90 110 140 126C190 108 250 108 300 124C340 112 370 114 390 122';

export function BandeauCarnaval({ largeur }: Props) {
  const p = useIdSvg('carnaval');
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
      {/* Couche 1 : ciel rose hachuré et soleil pâle, derrière le nuage et les étoiles. */}
      <Svg {...couche} {...masque} style={StyleSheet.absoluteFill} testID="bandeau-carnaval">
        <Defs>
          <Pattern id={`${p}-ciel-h`} width={10} height={3.6} patternUnits="userSpaceOnUse">
            <Path d="M-1 1.8h12" stroke="#E7A9C8" strokeWidth={1.6} strokeLinecap="round" />
          </Pattern>
          <Pattern
            id={`${p}-ciel-d`}
            width={10}
            height={4}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(38)"
          >
            <Path d="M-1 2h12" stroke="#D9B6E6" strokeWidth={1.5} strokeLinecap="round" />
          </Pattern>
        </Defs>
        <Rect width={390} height={200} fill="#F6CFE2" />
        <Rect width={390} height={200} fill={`url(#${p}-ciel-h)`} opacity={0.4} />
        <Rect width={390} height={150} fill={`url(#${p}-ciel-d)`} opacity={0.3} />
        <Circle cx={335} cy={66} r={22} fill="#FFF3C4" />
        <Circle cx={335} cy={66} r={22} stroke={ENCRE} strokeWidth={1.2} strokeOpacity={0.45} />
      </Svg>
      <NuageAnime k={k} actif={actif} />
      {ETOILES.map((_, i) => (
        <EtoileAnimee key={`e${i}`} k={k} i={i} actif={actif} />
      ))}
      {/* Couche 2 : collines lilas, sol clair hachuré et ligne d'horizon. */}
      <Svg {...couche} {...masque} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <Pattern id={`${p}-sol-h`} width={11} height={4.2} patternUnits="userSpaceOnUse">
            <Path d="M-1 2.1h13" stroke="#EBC3D6" strokeWidth={1.4} strokeLinecap="round" />
          </Pattern>
          <ClipPath id={`${p}-zone-sol`}>
            <Path d={SOL} />
          </ClipPath>
        </Defs>
        <Path d={`${COLLINES}V150H0Z`} fill="#E4D2F0" />
        <Path
          d={COLLINES}
          stroke={ENCRE}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeOpacity={0.5}
        />
        <Path d={SOL} fill="#FFF3E6" />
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
      {/* Couche 3 : bâton du masque et chapeau de fête (remontés de 26 px). */}
      <Svg {...couche} {...masque} style={StyleSheet.absoluteFill} pointerEvents="none">
        <G transform={`translate(0 ${-REMONTEE})`}>
          <Path
            d="M195 176V118"
            stroke={ENCRE}
            strokeWidth={3}
            strokeLinecap="round"
            strokeOpacity={0.7}
          />
          <Path
            d="M258 150l16-44l16 44z"
            fill={FRAMBOISE}
            stroke={ENCRE}
            strokeWidth={1.3}
            strokeOpacity={0.6}
            strokeLinejoin="round"
          />
          <Path
            d="M266 128h16M263 138h22"
            stroke={BLANC}
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.85}
          />
          <Circle
            cx={274}
            cy={104}
            r={5}
            fill={OR}
            stroke={ENCRE}
            strokeWidth={1.1}
            strokeOpacity={0.6}
          />
        </G>
      </Svg>
      {BALLONS.map((_, i) => (
        <BallonAnime key={`b${i}`} k={k} i={i} actif={actif} />
      ))}
      <MasqueAnime k={k} actif={actif} />
      {SERPENTINS.map((_, i) => (
        <SerpentinAnime key={`s${i}`} k={k} i={i} actif={actif} />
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
      <Confettis k={k} actif={actif} />
    </View>
  );
}
