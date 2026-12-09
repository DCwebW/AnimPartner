import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Pattern, Rect } from 'react-native-svg';

import { useIdSvg } from '@/svg/useIdSvg';

import { HAUTEUR_BANDEAU, LARGEUR_BANDEAU } from './dimensions';
import {
  BALANCE,
  COURONNES,
  ETOILES,
  etatFumee,
  FUMEE_DUREE,
  FUMEES,
  GALETTE,
  POUDRE,
  POUDRE_COUCHE,
  SCINTILLEMENT,
} from './epiphanie';
import { aller, entre } from './noel';
import { Piece } from './Piece';
import { useAnimationsActives, useBoucle } from './useBoucle';

// Scène de l'Épiphanie : toits et cheminées qui fument, galette des rois couronnée, deux
// couronnes en papier, fanions et poussière dorée. Reprise de
// design/propositions/03-epiphanie/bandeau.html. Le décor est fixe (plusieurs couches Svg) ;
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
const OR = '#F2C14E';
const PRUNE = '#7A2F7F';
const ROUGE = '#C0392B';
const CREME = '#FFFBE6';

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
      testID={`epiphanie-etoile-${i}`}
    >
      <Path
        d={`M${e.x} ${e.y - 5}L${e.x + 1.5} ${e.y - 1.5}L${e.x + 5} ${e.y}L${e.x + 1.5} ${e.y + 1.5}L${e.x} ${e.y + 5}L${e.x - 1.5} ${e.y + 1.5}L${e.x - 5} ${e.y}L${e.x - 1.5} ${e.y - 1.5}Z`}
        fill={CREME}
      />
    </Piece>
  );
}

function FumeeAnimee({ k, i, actif }: { k: number; i: number; actif: boolean }) {
  const f = FUMEES[i]!;
  const phase = useBoucle(FUMEE_DUREE, f.delai, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const v = etatFumee(phase.value, easeOut);
    return {
      opacity: v.opacite,
      transform: [{ translateY: v.decalage * k }, { scale: v.echelle }],
    };
  });
  return (
    <Piece
      k={k}
      x={f.x - 12}
      y={f.y - 22}
      l={28}
      h={24}
      origine={[12, 22]}
      style={style}
      testID={`epiphanie-fumee-${i}`}
    >
      <Circle cx={f.x} cy={f.y - 6} r={5} fill={CREME} opacity={0.85} />
      <Circle cx={f.x + 4} cy={f.y - 14} r={4} fill={CREME} opacity={0.7} />
    </Piece>
  );
}

const COURONNE_PATHS: readonly (readonly [string, number, number, number])[] = [
  // [contour, centre x, pied y, rayon de la gemme centrale]
  ['M55 84L55 71L61 73L66.4 64L70 71.6L73.6 64L79 73L85 71L85 84Z', 70, 84, 2.1],
  [
    'M237 66L237 54.3L242.2 56.1L246.88 48L250 54.84L253.12 48L257.8 56.1L263 54.3L263 66Z',
    250,
    66,
    1.8,
  ],
];

function CouronneAnimee({ k, i, actif }: { k: number; i: number; actif: boolean }) {
  const c = COURONNES[i]!;
  const [contour, cx, pied, r] = COURONNE_PATHS[i]!;
  const phase = useBoucle(c.duree * 2, c.delai, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = ease(aller(phase.value));
    return {
      transform: [
        { rotate: `${entre(-BALANCE.degres, BALANCE.degres, u)}deg` },
        { translateY: entre(0, -BALANCE.montee, u) * k },
      ],
    };
  });
  const gemme = pied - 6;
  const dx = i === 0 ? 8.4 : 7.28;
  const rs = i === 0 ? 1.5 : 1.3;
  const demi = 24;
  const haut = 34;
  return (
    <Piece
      k={k}
      x={cx - demi}
      y={pied - haut}
      l={2 * demi}
      h={haut + 8}
      origine={[demi, haut]}
      style={style}
      testID={`epiphanie-couronne-${i}`}
    >
      <Path d={contour} fill={OR} />
      <Path
        d={contour}
        stroke={ENCRE}
        strokeWidth={1.2}
        strokeLinejoin="round"
        strokeOpacity={0.6}
      />
      <Circle cx={cx} cy={gemme} r={r} fill={ROUGE} />
      <Circle cx={cx - dx} cy={gemme} r={rs} fill={PRUNE} />
      <Circle cx={cx + dx} cy={gemme} r={rs} fill={PRUNE} />
    </Piece>
  );
}

function GaletteAnimee({ k, actif }: { k: number; actif: boolean }) {
  const phase = useBoucle(GALETTE.duree * 2, GALETTE.delai, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = ease(aller(phase.value));
    return { transform: [{ scale: entre(1, GALETTE.echelleFin, u) }] };
  });
  const dessus =
    'M137 138C137 128 160 118 195 118C230 118 253 128 253 138C253 148 230 152 195 152C160 152 137 148 137 138Z';
  const couronne =
    'M175 126L175 109.1L183 111.7L190.2 100L195 109.88L199.8 100L207 111.7L215 109.1L215 126Z';
  return (
    <Piece
      k={k}
      x={120}
      y={70}
      l={150}
      h={80}
      origine={[GALETTE.x - 120, GALETTE.y - 70]}
      style={style}
      testID="epiphanie-galette"
    >
      <G transform="translate(0 -22)">
        <Ellipse cx={195} cy={152} rx={66} ry={12} fill="#F6F1E6" />
        <Ellipse
          cx={195}
          cy={152}
          rx={66}
          ry={12}
          stroke={ENCRE}
          strokeWidth={1.2}
          strokeOpacity={0.5}
        />
        <Path d={dessus} fill="#E3A83B" />
        <Ellipse cx={195} cy={136} rx={50} ry={13} fill="#F0BE55" />
        <Path
          d="M150 136Q172 124 195 136Q218 148 240 136M162 130Q195 150 228 130M180 125Q195 143 210 125"
          stroke="#B87A1E"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <Path
          d={dessus}
          stroke={ENCRE}
          strokeWidth={1.5}
          strokeLinejoin="round"
          strokeOpacity={0.6}
        />
        <Path
          d="M143 144l4 2M158 148l4 1.5M176 150l4 1M196 150.5h4M214 150l4-1M232 148l4-1.5M247 144l4-2"
          stroke="#B87A1E"
          strokeWidth={1.4}
          strokeLinecap="round"
        />
        <Path d={couronne} fill={OR} />
        <Path
          d={couronne}
          stroke={ENCRE}
          strokeWidth={1.2}
          strokeLinejoin="round"
          strokeOpacity={0.6}
        />
        <Circle cx={195} cy={118.2} r={2.8} fill={ROUGE} />
        <Circle cx={183.8} cy={118.2} r={2} fill={PRUNE} />
        <Circle cx={206.2} cy={118.2} r={2} fill={PRUNE} />
      </G>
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
    POUDRE_COUCHE.map((c, i) => (
      <Rect
        key={`${decalage}-${i}`}
        x={c.x}
        y={c.y + decalage}
        width={5}
        height={3}
        rx={1}
        fill={c.couleur}
        transform={`rotate(${c.degres} ${c.x} ${c.y + decalage})`}
      />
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
      testID="epiphanie-poudre"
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

// [mur, toit, couleur du toit, fenêtre x, fenêtre y]
const MAISONS: readonly (readonly [string, string, string, number, number])[] = [
  ['M10 140V112L32 98L54 112V140Z', 'M7 114L32 94L57 114Z', '#C9694A', 29, 120],
  ['M60 140V100L80 86L100 100V140Z', 'M57 102L80 82L103 102Z', '#B85A3E', 77, 108],
  ['M106 140V118L126 104L146 118V140Z', 'M103 120L126 100L149 120Z', '#C9694A', 123, 126],
  ['M262 140V106L283 92L304 106V140Z', 'M259 108L283 88L307 108Z', '#C9694A', 280, 114],
  ['M310 140V118L329 104L348 118V140Z', 'M307 120L329 100L351 120Z', '#B85A3E', 326, 126],
  ['M354 140V102L371 88L388 102V140Z', 'M351 104L371 84L391 104Z', '#C9694A', 368, 110],
];

const CHEMINEES: readonly (readonly [number, number])[] = [
  [88, 112],
  [285, 100],
  [372, 104],
];

// [x du bord gauche, y du bord gauche, couleur]
const FANIONS: readonly (readonly [number, number, string])[] = [
  [6, 8.0, PRUNE],
  [50, 17.4, OR],
  [94, 24.0, CREME],
  [138, 27.9, ROUGE],
  [182, 29.0, PRUNE],
  [226, 27.4, OR],
  [270, 23.0, CREME],
  [314, 15.9, ROUGE],
  [358, 6.0, PRUNE],
];

const SOL = 'M0 150c40-4 80 2 130-1 50-3 90 3 140 0 50-3 90 2 120 1v50H0z';
const LIGNE_SOL = 'M0 150c40-4 80 2 130-1 50-3 90 3 140 0 50-3 90 2 120 1';

export function BandeauEpiphanie({ largeur }: Props) {
  const p = useIdSvg('epiphanie');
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
      {/* Couche 1 : ciel safran et soleil pâle, derrière les étoiles. */}
      <Svg {...couche} {...masque} style={StyleSheet.absoluteFill} testID="bandeau-epiphanie">
        <Defs>
          <Pattern id={`${p}-ciel-h`} width={10} height={3.6} patternUnits="userSpaceOnUse">
            <Path d="M-1 1.8h12" stroke="#E6B95A" strokeWidth={1.6} strokeLinecap="round" />
          </Pattern>
          <Pattern
            id={`${p}-ciel-d`}
            width={10}
            height={4}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(38)"
          >
            <Path d="M-1 2h12" stroke="#EBC06A" strokeWidth={1.5} strokeLinecap="round" />
          </Pattern>
        </Defs>
        <Rect width={390} height={200} fill="#F3CF82" />
        <Rect width={390} height={200} fill={`url(#${p}-ciel-h)`} opacity={0.4} />
        <Rect width={390} height={150} fill={`url(#${p}-ciel-d)`} opacity={0.3} />
        <Circle cx={330} cy={70} r={24} fill="#FFF3C4" />
        <Circle cx={330} cy={70} r={24} stroke={ENCRE} strokeWidth={1.2} strokeOpacity={0.45} />
      </Svg>
      {ETOILES.map((_, i) => (
        <EtoileAnimee key={`e${i}`} k={k} i={i} actif={actif} />
      ))}
      {/* Couche 2 : toits, fenêtres et cheminées. */}
      <Svg {...couche} {...masque} style={StyleSheet.absoluteFill} pointerEvents="none">
        {MAISONS.map(([mur, toit, fondToit, fx, fy], i) => (
          <G key={i}>
            <Path d={mur} fill="#FBE9C6" />
            <Path d={toit} fill={fondToit} />
            <Path
              d={mur}
              stroke={ENCRE}
              strokeWidth={1.3}
              strokeLinejoin="round"
              strokeOpacity={0.55}
            />
            <Rect x={fx} y={fy} width={6} height={8} rx={1} fill="#E8A53A" opacity={0.95} />
          </G>
        ))}
        {CHEMINEES.map(([x, y], i) => (
          <Rect key={i} x={x} y={y} width={8} height={14} fill="#8A4A38" />
        ))}
      </Svg>
      {FUMEES.map((_, i) => (
        <FumeeAnimee key={`m${i}`} k={k} i={i} actif={actif} />
      ))}
      {/* Couche 3 : sol clair. */}
      <Svg {...couche} {...masque} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <Pattern id={`${p}-sol-h`} width={11} height={4.2} patternUnits="userSpaceOnUse">
            <Path d="M-1 2.1h13" stroke="#E8CFA0" strokeWidth={1.4} strokeLinecap="round" />
          </Pattern>
          <ClipPath id={`${p}-zone-sol`}>
            <Path d={SOL} />
          </ClipPath>
        </Defs>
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
      <GaletteAnimee k={k} actif={actif} />
      {COURONNES.map((_, i) => (
        <CouronneAnimee key={`c${i}`} k={k} i={i} actif={actif} />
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
