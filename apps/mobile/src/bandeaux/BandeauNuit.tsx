import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  LinearGradient,
  Path,
  Pattern,
  Rect,
  Stop,
} from 'react-native-svg';

import { useIdSvg } from '@/svg/useIdSvg';

import { valeurEtapes } from './automne';
import { HAUTEUR_BANDEAU, LARGEUR_BANDEAU } from './dimensions';
import { aller } from './noel';
import {
  AMPLITUDE_ONDULE,
  DELAI_PATTE_OPPOSEE,
  ETAPES_AILE,
  ETOILES,
  FILANTES,
  GROUPES_OISEAUX,
  LOUP_MARCHE,
  LOUP_OEIL,
  LOUP_PAS,
  LOUP_PATTE,
  LOUP_POSITION,
  ONDULES,
  PATTES,
  SCINTILLE,
  SCINTILLE_CROIX,
  type Etoile,
  type GroupeOiseaux,
  type Oiseau,
  type Patte,
} from './nuit';
import { Piece } from './Piece';
import { useAnimationsActives, useBoucle } from './useBoucle';

// Scène « nuit » : ciel étoilé, lune, oiseaux, sapins et ombre d'un loup entre les deux rangées.
// Reprise de la planche NuitAnimee (design/canvas/). Le décor est fixe, découpé en quatre
// couches Svg qui ne se redessinent jamais, dans l'ordre de profondeur de la planche : ciel ;
// (étoiles et étoiles filantes) ; lune et sapins du fond ; (loup) ; sapins de devant ;
// (oiseaux) ; sol. Chaque élément animé vit dans sa propre petite vue, déplacée par
// transformation et opacité sur le thread de l'interface ; les animations imbriquées de la
// planche (traversée, ondulation, battement ; marche, pas, pattes) sont des vues imbriquées.
// Avec la réduction des animations du système, rien ne bouge : état fixe de la planche (étoiles
// à leur place, oiseaux et loup au point de départ, étoiles filantes invisibles).

type Props = {
  /** Largeur affichée ; la hauteur suit en gardant les proportions de la planche. */
  largeur: number;
};

/** Avancement 0 → 1 d'une boucle alternée (`aller`), passé en ease-in-out comme la planche. */
const ALLER_RETOUR = [
  { t: 0, v: 0 },
  { t: 1, v: 1 },
] as const;

/** Apparence des étoiles rondes (rayon et opacité du remplissage), dans l'ordre d'`ETOILES`. */
const ASPECT_RONDES: Record<number, { r: number; opacite: number }> = {
  0: { r: 1.9, opacite: 1 },
  1: { r: 1.4, opacite: 0.8 },
  2: { r: 1.7, opacite: 1 },
  3: { r: 1.2, opacite: 0.7 },
  4: { r: 1.9, opacite: 1 },
  5: { r: 1.3, opacite: 0.75 },
  6: { r: 1.5, opacite: 0.65 },
  7: { r: 1.6, opacite: 0.8 },
};
const CROIX = [
  { d: 'M108 44v7M104.5 47.5h7', largeur: 1.4, opacite: 0.85 },
  { d: 'M192 54v6M189 57h6', largeur: 1.2, opacite: 0.7 },
];

const masque = {
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants' as const,
};

function DefsCiel({ p }: { p: string }) {
  return (
    <Defs>
      <Pattern id={`${p}-ciel-h`} width={10} height={3.6} patternUnits="userSpaceOnUse">
        <Path d="M-1 1.8h12" stroke="#39406B" strokeWidth={1.7} strokeLinecap="round" />
      </Pattern>
      <Pattern id={`${p}-ciel-v`} width={3.6} height={10} patternUnits="userSpaceOnUse">
        <Path d="M1.8-1v12" stroke="#2B3155" strokeWidth={1.5} strokeLinecap="round" />
      </Pattern>
      <Pattern
        id={`${p}-ciel-d1`}
        width={10}
        height={3.8}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(38)"
      >
        <Path d="M-1 1.9h12" stroke="#4A5490" strokeWidth={1.6} strokeLinecap="round" />
      </Pattern>
      <Pattern
        id={`${p}-ciel-d2`}
        width={10}
        height={4}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-42)"
      >
        <Path d="M-1 2h12" stroke="#3B4477" strokeWidth={1.5} strokeLinecap="round" />
      </Pattern>
    </Defs>
  );
}

function DefsLune({ p }: { p: string }) {
  return (
    <Defs>
      <Pattern id={`${p}-lune-h`} width={7} height={3.2} patternUnits="userSpaceOnUse">
        <Path d="M-1 1.6h9" stroke="#D9C89A" strokeWidth={1.4} strokeLinecap="round" />
      </Pattern>
      <Pattern
        id={`${p}-lune-d`}
        width={7}
        height={3.2}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(34)"
      >
        <Path d="M-1 1.6h9" stroke="#C7B382" strokeWidth={1.5} strokeLinecap="round" />
      </Pattern>
      <ClipPath id={`${p}-zone-lune`}>
        <Circle cx={318} cy={42} r={20} />
      </ClipPath>
    </Defs>
  );
}

function DefsSol({ p }: { p: string }) {
  return (
    <Defs>
      <Pattern id={`${p}-sol-h`} width={10} height={3.6} patternUnits="userSpaceOnUse">
        <Path d="M-1 1.8h12" stroke="#2F6B4E" strokeWidth={1.7} strokeLinecap="round" />
      </Pattern>
      <Pattern id={`${p}-sol-v`} width={3.6} height={10} patternUnits="userSpaceOnUse">
        <Path d="M1.8-1v12" stroke="#14301F" strokeWidth={1.5} strokeLinecap="round" />
      </Pattern>
      <Pattern
        id={`${p}-sol-d1`}
        width={10}
        height={3.8}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-40)"
      >
        <Path d="M-1 1.9h12" stroke="#224C37" strokeWidth={1.6} strokeLinecap="round" />
      </Pattern>
      <Pattern
        id={`${p}-sol-d2`}
        width={10}
        height={4}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(36)"
      >
        <Path d="M-1 2h12" stroke="#3C7F58" strokeWidth={1.5} strokeLinecap="round" />
      </Pattern>
      <ClipPath id={`${p}-zone-sol`}>
        <Path d="M0 105c34-4 64 2 100-1 36-3 66 3 104 1 38-2 74 3 112 0 30-2 56 2 74 1v94H0z" />
      </ClipPath>
    </Defs>
  );
}

/** Vue animée qui couvre tout le bandeau : porte une transformation pour ses descendants. */
function Voile({
  style,
  testID,
  children,
}: {
  style: ReturnType<typeof useAnimatedStyle> | undefined;
  testID?: string;
  children: React.ReactNode;
}) {
  return (
    <Animated.View pointerEvents="none" testID={testID} style={[StyleSheet.absoluteFill, style]}>
      {children}
    </Animated.View>
  );
}

function EtoileAnimee({ k, i, actif }: { k: number; i: number; actif: boolean }) {
  const e: Etoile = ETOILES[i]!;
  const phase = useBoucle(e.duree, e.delai, actif);
  const croix = e.forme === 'croix';
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = phase.value;
    if (croix) {
      return {
        opacity: valeurEtapes(SCINTILLE_CROIX.opacite, u, 'douce'),
        transform: [
          { rotate: `${valeurEtapes(SCINTILLE_CROIX.degres, u, 'douce')}deg` },
          { scale: valeurEtapes(SCINTILLE_CROIX.echelle, u, 'douce') },
        ],
      };
    }
    return {
      opacity: valeurEtapes(SCINTILLE.opacite, u, 'douce'),
      transform: [
        { translateX: valeurEtapes(SCINTILLE.x, u, 'douce') * k },
        { translateY: valeurEtapes(SCINTILLE.y, u, 'douce') * k },
        { scale: valeurEtapes(SCINTILLE.echelle, u, 'douce') },
      ],
    };
  });
  // Boîte centrée sur l'étoile : l'échelle et la rotation se font autour de son centre.
  const demi = croix ? 7 : 4;
  const boite = { x: e.x - demi, y: e.y - demi, l: demi * 2, h: demi * 2 };
  return (
    <Piece k={k} {...boite} origine={[demi, demi]} style={style} testID={`nuit-etoile-${i}`}>
      {croix ? (
        <Path
          d={CROIX[i - 8]!.d}
          stroke="#E8E4D0"
          strokeWidth={CROIX[i - 8]!.largeur}
          strokeLinecap="round"
          strokeOpacity={CROIX[i - 8]!.opacite}
        />
      ) : (
        <Circle
          cx={e.x}
          cy={e.y}
          r={ASPECT_RONDES[i]!.r}
          fill="#E8E4D0"
          fillOpacity={ASPECT_RONDES[i]!.opacite}
        />
      )}
    </Piece>
  );
}

function FilanteAnimee({ k, p, i, actif }: { k: number; p: string; i: number; actif: boolean }) {
  const f = FILANTES[i]!;
  const phase = useBoucle(f.duree, f.delai, actif);
  const style = useAnimatedStyle(() => {
    // Invisible hors de son passage, au repos et en animations réduites.
    if (!actif) return { opacity: 0 };
    const u = phase.value;
    const d = valeurEtapes(f.progres, u, 'lineaire');
    return {
      opacity: valeurEtapes(f.opacite, u, 'lineaire'),
      transform: [{ translateX: d * f.deplacement.x * k }, { translateY: d * f.deplacement.y * k }],
    };
  });
  const idTraine = `${p}-traine${i}`;
  const boite = {
    x: f.x - 4,
    y: f.y + f.traine.y - 4,
    l: f.traine.x + 8,
    h: -f.traine.y + 8,
  };
  return (
    <Piece k={k} {...boite} origine={[0, 0]} style={style} testID={`nuit-filante-${i}`}>
      <Defs>
        <LinearGradient
          id={idTraine}
          x1={0}
          y1={0}
          x2={f.traine.x}
          y2={f.traine.y}
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset={0} stopColor="#FFF8E0" />
          <Stop offset={1} stopColor="#FFF8E0" stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <G transform={`translate(${f.x} ${f.y})`}>
        <Path
          d={`M0 0L${f.traine.x} ${f.traine.y}`}
          stroke={`url(#${idTraine})`}
          strokeWidth={f.epaisseur}
          strokeLinecap="round"
        />
        <Circle r={f.rayon} fill="#FFF8E0" />
      </G>
    </Piece>
  );
}

function OiseauAnime({
  k,
  groupe,
  oiseau,
  index,
  actif,
}: {
  k: number;
  groupe: GroupeOiseaux;
  oiseau: Oiseau;
  index: number;
  actif: boolean;
}) {
  const ondule = ONDULES[oiseau.ondule]!;
  const phaseOndule = useBoucle(ondule.duree * 2, ondule.delai, actif);
  const phaseAile = useBoucle(oiseau.aile.duree, oiseau.aile.delai, actif);
  const styleOndule = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = valeurEtapes(ALLER_RETOUR, aller(phaseOndule.value), 'douce');
    return { transform: [{ translateY: -AMPLITUDE_ONDULE * u * k }] };
  });
  const styleAile = useAnimatedStyle(() => {
    if (!actif) return {};
    return { transform: [{ scaleY: valeurEtapes(ETAPES_AILE, phaseAile.value, 'douce') }] };
  });
  // Le battement pivote autour du bas de l'aile (la ligne y = 0 de l'oiseau).
  const gx = groupe.x + oiseau.x;
  const gy = groupe.y + oiseau.y;
  const marge = oiseau.demiEnvergure + 2;
  return (
    <Voile style={styleOndule} testID={`nuit-ondule-${groupe.id}-${index}`}>
      <Piece
        k={k}
        x={gx - marge}
        y={gy - 5}
        l={marge * 2}
        h={9}
        origine={[marge, 5]}
        style={styleAile}
        testID={`nuit-aile-${groupe.id}-${index}`}
      >
        <G transform={`translate(${gx} ${gy})`}>
          <Path
            d={oiseau.chemin}
            stroke="#C9CEE6"
            strokeWidth={oiseau.trait.largeur}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity={oiseau.trait.opacite}
          />
        </G>
      </Piece>
    </Voile>
  );
}

function GroupeVol({ k, groupe, actif }: { k: number; groupe: GroupeOiseaux; actif: boolean }) {
  const phase = useBoucle(groupe.vol.duree, groupe.vol.delai, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = phase.value;
    return {
      transform: [
        { translateX: valeurEtapes(groupe.vol.x, u, 'lineaire') * k },
        { translateY: valeurEtapes(groupe.vol.y, u, 'lineaire') * k },
      ],
    };
  });
  return (
    <Voile style={style} testID={`nuit-vol-${groupe.id}`}>
      {groupe.oiseaux.map((o, i) => (
        <OiseauAnime key={i} k={k} groupe={groupe} oiseau={o} index={i} actif={actif} />
      ))}
    </Voile>
  );
}

function PatteAnimee({
  k,
  patte,
  index,
  phase,
  actif,
}: {
  k: number;
  patte: Patte;
  index: number;
  phase: SharedValue<number>;
  actif: boolean;
}) {
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = valeurEtapes(ALLER_RETOUR, aller(phase.value), 'douce');
    const degres = LOUP_PATTE.degres + (-LOUP_PATTE.degres - LOUP_PATTE.degres) * u;
    return { transform: [{ rotate: `${degres}deg` }] };
  });
  // La patte pivote autour de son haut.
  const gx = LOUP_POSITION.x + patte.x;
  const gy = LOUP_POSITION.y + patte.haut;
  return (
    <Piece
      k={k}
      x={gx - 4}
      y={gy - 2}
      l={8}
      h={patte.bas - patte.haut + 4}
      origine={[4, 2]}
      style={style}
      testID={`nuit-patte-${index}`}
    >
      <G transform={`translate(${LOUP_POSITION.x} ${LOUP_POSITION.y})`}>
        <Path
          d={`M${patte.x} ${patte.haut}v${patte.bas - patte.haut}`}
          stroke="#0F1322"
          strokeWidth={patte.largeur}
          strokeLinecap="round"
        />
      </G>
    </Piece>
  );
}

function Loup({ k, actif }: { k: number; actif: boolean }) {
  const marche = useBoucle(LOUP_MARCHE.duree, LOUP_MARCHE.delai, actif);
  const pas = useBoucle(LOUP_PAS.duree * 2, LOUP_PAS.delai, actif);
  const patteA = useBoucle(LOUP_PATTE.duree * 2, 0, actif);
  const patteB = useBoucle(LOUP_PATTE.duree * 2, DELAI_PATTE_OPPOSEE, actif);
  const oeil = useBoucle(LOUP_OEIL.duree, LOUP_OEIL.delai, actif);
  const styleMarche = useAnimatedStyle(() => {
    if (!actif) return {};
    return {
      transform: [{ translateX: valeurEtapes(LOUP_MARCHE.x, marche.value, 'lineaire') * k }],
    };
  });
  const stylePas = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = valeurEtapes(ALLER_RETOUR, aller(pas.value), 'douce');
    return { transform: [{ translateY: -LOUP_PAS.amplitude * u * k }] };
  });
  const styleOeil = useAnimatedStyle(() => {
    if (!actif) return {};
    return { opacity: valeurEtapes(LOUP_OEIL.opacite, oeil.value, 'lineaire') };
  });
  const { x, y } = LOUP_POSITION;
  return (
    <Voile style={styleMarche} testID="nuit-loup">
      <Voile style={stylePas} testID="nuit-loup-corps">
        {PATTES.map((patte, i) => (
          <PatteAnimee
            key={i}
            k={k}
            patte={patte}
            index={i}
            phase={patte.opposee ? patteB : patteA}
            actif={actif}
          />
        ))}
        <Piece k={k} x={x - 22} y={y - 20} l={44} h={22} origine={[0, 0]} style={undefined}>
          <G transform={`translate(${x} ${y})`}>
            <Path
              d="M-9 -5.5C-10.5 -8 -11.5 -9.5 -13 -10L-18.5 -10.2Q-19.6 -11 -18.8 -11.9L-15 -13.6L-13.6 -18.4L-11.6 -15.2L-10.6 -18L-9.6 -14.2C-7 -12.6 -2 -12 4 -12C8 -12 10.5 -11.6 11.5 -10.5Q16 -10 19.5 -5.5Q15.5 -7 11.5 -7.6C11 -6 10 -5 8.5 -5Z"
              fill="#0F1322"
              fillOpacity={0.92}
            />
          </G>
        </Piece>
        <Piece
          k={k}
          x={x - 17.4}
          y={y - 15.6}
          l={6}
          h={6}
          origine={[0, 0]}
          style={styleOeil}
          testID="nuit-oeil"
        >
          <Circle cx={x - 14.4} cy={y - 12.6} r={0.6} fill="#E0CE92" />
        </Piece>
      </Voile>
    </Voile>
  );
}

export function BandeauNuit({ largeur }: Props) {
  const p = useIdSvg('nuit');
  const actif = useAnimationsActives();
  const k = largeur / LARGEUR_BANDEAU;
  const hauteur = (largeur * HAUTEUR_BANDEAU) / LARGEUR_BANDEAU;
  const couche = {
    width: largeur,
    height: hauteur,
    viewBox: `0 0 ${LARGEUR_BANDEAU} ${HAUTEUR_BANDEAU}`,
    fill: 'none' as const,
  };

  return (
    <View style={{ width: largeur, height: hauteur, overflow: 'hidden' }} {...masque}>
      <Svg {...couche} style={StyleSheet.absoluteFill} {...masque} testID="bandeau-nuit">
        <DefsCiel p={p} />
        <Rect width={390} height={200} fill="#1F2340" />
        <Rect width={390} height={200} fill={`url(#${p}-ciel-h)`} opacity={0.5} />
        <Rect width={390} height={200} fill={`url(#${p}-ciel-d1)`} opacity={0.34} />
        <Rect width={390} height={100} fill={`url(#${p}-ciel-v)`} opacity={0.45} />
        <Rect width={390} height={56} fill={`url(#${p}-ciel-d2)`} opacity={0.4} />
        <Rect width={390} height={28} fill={`url(#${p}-ciel-h)`} opacity={0.4} />
      </Svg>
      {ETOILES.map((_, i) => (
        <EtoileAnimee key={i} k={k} i={i} actif={actif} />
      ))}
      {FILANTES.map((_, i) => (
        <FilanteAnimee key={i} k={k} p={p} i={i} actif={actif} />
      ))}
      <Svg {...couche} style={StyleSheet.absoluteFill} pointerEvents="none">
        <DefsLune p={p} />
        <Circle cx={318} cy={42} r={32} fill="#2C3158" fillOpacity={0.75} />
        <Circle cx={318} cy={42} r={20} fill="#F3E7C4" />
        <G clipPath={`url(#${p}-zone-lune)`}>
          <Rect x={296} y={20} width={44} height={44} fill={`url(#${p}-lune-h)`} opacity={0.45} />
          <Rect x={296} y={20} width={44} height={44} fill={`url(#${p}-lune-d)`} opacity={0.35} />
          <Circle cx={310} cy={36} r={4.5} fill="#D7C593" fillOpacity={0.75} />
          <Circle cx={325} cy={50} r={3.2} fill="#D7C593" fillOpacity={0.65} />
          <Circle cx={327} cy={33} r={2.2} fill="#D7C593" fillOpacity={0.6} />
        </G>
        <Path
          d="M318 22c11 0 20 9 20 20s-9 20-20 20-20-9-20-20 9-20 20-20z"
          stroke="#F6EDD4"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeOpacity={0.9}
        />
        <Path
          d="M319 21c11.5 1 19.5 10 19 21s-10 19.5-21 19-19.5-10-19-21 9.5-19.5 21-19z"
          stroke="#F6EDD4"
          strokeWidth={1}
          strokeLinecap="round"
          strokeOpacity={0.4}
        />
        <Path d="M18 62l-9 18h18zM18 72l-12 17h24zM18 82l-15 24h30z" fill="#232A4A" />
        <Path d="M64 56l-10 19h20zM64 67l-13 18h26zM64 78l-16 28h32z" fill="#232A4A" />
        <Path d="M112 66l-8 16h16zM112 76l-11 15h22zM112 86l-14 20h28z" fill="#232A4A" />
        <Path d="M160 58l-10 18h20zM160 69l-12 17h24zM160 80l-15 26h30z" fill="#232A4A" />
        <Path d="M214 70l-8 15h16zM214 80l-11 14h22zM214 89l-13 17h26z" fill="#232A4A" />
        <Path d="M262 60l-9 18h18zM262 71l-12 16h24zM262 82l-15 24h30z" fill="#232A4A" />
        <Path d="M352 64l-9 17h18zM352 75l-12 16h24zM352 85l-15 21h30z" fill="#232A4A" />
      </Svg>
      <Loup k={k} actif={actif} />
      <Svg {...couche} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Path d="M40 74l-11 22h22zM40 86l-14 20h28zM40 96l-17 10h34z" fill="#141A2B" />
        <Path d="M90 68l-12 23h24zM90 81l-15 21h30zM90 92l-18 14h36z" fill="#141A2B" />
        <Path d="M140 78l-10 20h20zM140 89l-13 17h26zM140 97l-16 9h32z" fill="#141A2B" />
        <Path d="M188 70l-12 23h24zM188 83l-15 20h30zM188 93l-18 13h36z" fill="#141A2B" />
        <Path d="M238 80l-10 19h20zM238 90l-13 16h26zM238 98l-15 8h30z" fill="#141A2B" />
        <Path d="M290 72l-12 22h24zM290 85l-15 20h30zM290 95l-18 11h36z" fill="#141A2B" />
        <Path d="M336 82l-10 18h20zM336 92l-13 14h26zM336 99l-15 7h30z" fill="#141A2B" />
        <Path d="M378 76l-11 21h22zM378 88l-14 18h28z" fill="#141A2B" />
        <Path
          d="M40 74l-11 22h22M40 86l-14 20h28M90 68l-12 23h24M90 81l-15 21h30M188 70l-12 23h24M290 72l-12 22h24M290 85l-15 20h30"
          stroke="#4A5490"
          strokeWidth={1.1}
          strokeLinejoin="round"
          strokeOpacity={0.5}
        />
      </Svg>
      {GROUPES_OISEAUX.map((g) => (
        <GroupeVol key={g.id} k={k} groupe={g} actif={actif} />
      ))}
      <Svg {...couche} style={StyleSheet.absoluteFill} pointerEvents="none">
        <DefsSol p={p} />
        <Path
          d="M0 105c34-4 64 2 100-1 36-3 66 3 104 1 38-2 74 3 112 0 30-2 56 2 74 1v94H0z"
          fill="#16251F"
        />
        <G clipPath={`url(#${p}-zone-sol)`}>
          <Rect y={98} width={390} height={102} fill={`url(#${p}-sol-h)`} opacity={0.4} />
          <Rect y={98} width={390} height={102} fill={`url(#${p}-sol-d1)`} opacity={0.4} />
          <Rect y={124} width={390} height={76} fill={`url(#${p}-sol-v)`} opacity={0.45} />
          <Rect y={150} width={390} height={50} fill={`url(#${p}-sol-d2)`} opacity={0.3} />
        </G>
        <Path
          d="M0 105c34-4 64 2 100-1 36-3 66 3 104 1 38-2 74 3 112 0 30-2 56 2 74 1"
          stroke="#8A93B8"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeOpacity={0.65}
        />
        <Path
          d="M0 107c36-4 60 2 102-1 36-3 62 3 104 1 38-2 70 3 110 0 30-2 54 2 74 1"
          stroke="#8A93B8"
          strokeWidth={1}
          strokeLinecap="round"
          strokeOpacity={0.3}
        />
        <Path
          d="M10 105l-2-8M18 105l2-9M27 104l4-7M52 104l-2-9M62 104l2-9M88 103l-2-7M98 103l2-9M124 104l-2-8M134 104l3-7M160 105l-2-9M170 105l3-7M196 105l-2-8M206 105l2-9M232 104l-2-8M242 104l3-7M268 105l-2-9M278 105l3-7M304 104l-2-8M314 104l2-9M340 104l-2-8M350 104l3-7M376 103l-2-9"
          stroke="#3C7F58"
          strokeWidth={1.7}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}
