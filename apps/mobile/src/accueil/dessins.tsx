import { COULEURS_JEUX } from '@animpartner/shared';
import Svg, {
  ClipPath,
  Defs,
  G,
  LinearGradient,
  Path,
  Pattern,
  Circle,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

import { useIdSvg } from '@/svg/useIdSvg';
import { POLICES } from '@/theme/polices';

// Dessins des trois boutons de l'accueil, repris de la maquette MvpVentChoixInactif :
// fond au trait blanc à 30 %, et libellé dans le style du logo. Valeurs fixes, jamais
// d'aléatoire. Décoratifs : le libellé du bouton porte le sens.

const MASQUE = {
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
} as const;

const TRAIT = {
  stroke: '#FFFFFF',
  strokeOpacity: 0.3,
  strokeWidth: 2.4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

const CONTOUR = '#1E2A45';
const CREME = '#FBF4E2';
const ECLAT = '#F5C56A';

/** Fond du bouton Énigmes : hachures bleues, loupe, points d'interrogation, clé, ampoule. */
export function FondEnigmes() {
  const id = useIdSvg('fond-enigmes');
  return (
    <Svg
      width="100%"
      height={120}
      viewBox="0 0 350 120"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      style={{ position: 'absolute', left: 0, top: 0 }}
      {...MASQUE}
    >
      <Defs>
        <Pattern
          id={`${id}-h`}
          width={9}
          height={3.6}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-32)"
        >
          <Path d="M-1 1.8h11" stroke="#1E4A86" strokeWidth={1.5} strokeLinecap="round" />
        </Pattern>
      </Defs>
      <Rect width={350} height={120} fill={`url(#${id}-h)`} opacity={0.35} />
      <G {...TRAIT}>
        <Circle cx={302} cy={38} r={19} />
        <Path d="M302 25c6 0 11 5 12 10" strokeWidth={1.8} strokeOpacity={0.24} />
        <Path d="M316 52l17 17" strokeWidth={5.5} />
        <Path d="M18 26c0-10 17-12 19-3 2 7-8 10-10 15v5M27 51v.5" />
        <Path
          d="M94 12c0-6 10-8 11-2 1 4-4 6-5 9v3M100 28v.5"
          strokeWidth={1.8}
          transform="rotate(14 100 20)"
        />
        <G transform="rotate(-14 40 98)">
          <Circle cx={24} cy={98} r={8} />
          <Circle cx={24} cy={98} r={3} strokeWidth={1.8} />
          <Path d="M32 98h34M58 98v6M51 98v5" />
        </G>
        <Path d="M276 104a11 11 0 1 0-15 0c2 1.6 2.6 3.2 2.6 5.5h10c0-2.3.5-3.9 2.4-5.5zM264 113h9M268 79v-4M254 85l-3-2M282 85l3-2" />
      </G>
    </Svg>
  );
}

/** Fond du bouton Questions : hachures rouges, signes, chiffres, livres, règle. */
export function FondQuestions() {
  const id = useIdSvg('fond-questions');
  return (
    <Svg
      width="100%"
      height={120}
      viewBox="0 0 350 120"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      style={{ position: 'absolute', left: 0, top: 0 }}
      {...MASQUE}
    >
      <Defs>
        <Pattern
          id={`${id}-h`}
          width={9}
          height={3.6}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(34)"
        >
          <Path d="M-1 1.8h11" stroke="#9A2E1A" strokeWidth={1.5} strokeLinecap="round" />
        </Pattern>
      </Defs>
      <Rect width={350} height={120} fill={`url(#${id}-h)`} opacity={0.35} />
      <G {...TRAIT}>
        <Path d="M20 22h20M30 12v20" />
        <Path d="M304 12l12 12M316 12l-12 12" />
        <Path d="M96 16h14M96 22h14" />
        <Path d="M318 60h18M327 53v.5M327 67v.5" />
        <Path d="M14 108h48l-3 8H16zM20 98h40l-2 10H22zM12 88h44l-3 10H14z" />
        <Path
          d="M262 106l60-24 4 10-60 24zM274 101l2 4M286 96l2 4M298 91l2 4M310 86l2 4"
          strokeWidth={2}
        />
        <Path d="M224 12l16-3 16 3v20l-16-3-16 3zM240 9v20" />
      </G>
      <G fill="#FFFFFF" fillOpacity={0.3}>
        <SvgText
          x={16}
          y={70}
          fontSize={18}
          fontFamily={POLICES.fredoka700}
          transform="rotate(10 16 70)"
        >
          7
        </SvgText>
        <SvgText
          x={138}
          y={24}
          fontSize={15}
          fontFamily={POLICES.fredoka700}
          transform="rotate(-6 138 24)"
        >
          2+3
        </SvgText>
      </G>
    </Svg>
  );
}

/** Fond du bouton En vrac : moitié bleue, moitié rouge, séparées par un trait crème ondulé. */
export function FondVrac() {
  const id = useIdSvg('fond-vrac');
  const separation = 'M184-2c-10 26 12 44 -4 66-10 14-2 30-10 58';
  return (
    <Svg
      width="100%"
      height={120}
      viewBox="0 0 350 120"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      style={{ position: 'absolute', left: 0, top: 0 }}
      {...MASQUE}
    >
      <Defs>
        <Pattern
          id={`${id}-b`}
          width={9}
          height={3.6}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-32)"
        >
          <Path d="M-1 1.8h11" stroke="#1E4A86" strokeWidth={1.5} strokeLinecap="round" />
        </Pattern>
        <Pattern
          id={`${id}-r`}
          width={9}
          height={3.6}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(34)"
        >
          <Path d="M-1 1.8h11" stroke="#9A2E1A" strokeWidth={1.5} strokeLinecap="round" />
        </Pattern>
        <ClipPath id={`${id}-zone`}>
          <Path d="M184-2c-10 26 12 44 -4 66-10 14-2 30-10 58h182V-2z" />
        </ClipPath>
      </Defs>
      <Rect width={350} height={120} fill={COULEURS_JEUX.bleu} />
      <Rect width={350} height={120} fill={`url(#${id}-b)`} opacity={0.35} />
      <G clipPath={`url(#${id}-zone)`}>
        <Rect width={350} height={120} fill={COULEURS_JEUX.rouge} />
        <Rect width={350} height={120} fill={`url(#${id}-r)`} opacity={0.35} />
      </G>
      <Path d={separation} stroke={CREME} strokeWidth={3.2} strokeLinecap="round" />
      <Path
        d={separation}
        transform="translate(1.5 0)"
        stroke="#4A3F36"
        strokeWidth={1}
        strokeLinecap="round"
        strokeOpacity={0.35}
      />
      <G {...TRAIT}>
        <Path d="M18 26c0-10 17-12 19-3 2 7-8 10-10 15v5M27 51v.5" />
        <Circle cx={40} cy={94} r={13} />
        <Path d="M49 103l13 13" strokeWidth={5} />
        <Path d="M300 22h20M310 12v20" />
        <Path
          d="M262 106l60-24 4 10-60 24zM274 101l2 4M286 96l2 4M298 91l2 4M310 86l2 4"
          strokeWidth={2}
        />
      </G>
      <SvgText
        x={306}
        y={70}
        fontSize={16}
        fontFamily={POLICES.fredoka700}
        fill="#FFFFFF"
        fillOpacity={0.3}
        transform="rotate(-8 306 70)"
      >
        2+3
      </SvgText>
    </Svg>
  );
}

type JeuLibelle = 'enigmes' | 'questions' | 'vrac';

const LIBELLES: Record<
  JeuLibelle,
  { texte: string; largeur: number; viewBox: string; taille: number; x: number; hauteur: number }
> = {
  enigmes: {
    texte: 'Énigmes',
    largeur: 205,
    viewBox: '0 0 250 78',
    taille: 50,
    x: 132,
    hauteur: 64,
  },
  questions: {
    texte: 'Questions',
    largeur: 238,
    viewBox: '0 0 290 78',
    taille: 46,
    x: 130,
    hauteur: 64,
  },
  vrac: { texte: 'En vrac', largeur: 205, viewBox: '0 0 250 78', taille: 50, x: 125, hauteur: 64 },
};

const ECLATS: Record<JeuLibelle, string> = {
  enigmes: 'M6 22l12 8M2 40l14 1M10 58l11-7',
  questions: 'M284 22l-12 8M288 40l-14 1M280 58l-11-7',
  vrac: 'M6 22l12 8M2 40l14 1M10 58l11-7M244 22l-12 8M248 40l-14 1M240 58l-11-7',
};

/** Le libellé du jeu, dans le style du logo : lettres hachurées, contour marine, bordure crème. */
export function LibelleJeu({ jeu }: { jeu: JeuLibelle }) {
  const id = useIdSvg('libelle');
  const { texte, largeur, viewBox, taille, x, hauteur } = LIBELLES[jeu];
  const commun = {
    x,
    y: 57,
    fontSize: taille,
    fontFamily: POLICES.fredoka700,
    textAnchor: 'middle',
    strokeLinejoin: 'round',
  } as const;
  const remplissage =
    jeu === 'enigmes' ? '#5A82C6' : jeu === 'questions' ? '#E8694C' : `url(#${id}-lettres)`;
  const hachure = jeu === 'enigmes' ? '#1C3560' : jeu === 'questions' ? '#6E1E10' : CONTOUR;
  const opaciteHachure = jeu === 'enigmes' ? 0.38 : jeu === 'questions' ? 0.34 : 0.3;
  return (
    <Svg
      width={largeur}
      height={hauteur}
      viewBox={viewBox}
      style={{ position: 'relative', overflow: 'visible' }}
      {...MASQUE}
    >
      <Defs>
        <LinearGradient id={`${id}-lettres`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0.5" stopColor="#5A82C6" />
          <Stop offset="0.5" stopColor="#E8694C" />
        </LinearGradient>
        <Pattern
          id={`${id}-hachure`}
          width={6}
          height={2.8}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-38)"
        >
          <Path d="M-1 1.4h8" stroke={hachure} strokeWidth={1.1} strokeLinecap="round" />
        </Pattern>
      </Defs>
      <Path d={ECLATS[jeu]} stroke={ECLAT} strokeWidth={6} strokeLinecap="round" />
      <Path
        d={ECLATS[jeu]}
        stroke={CONTOUR}
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeOpacity={0.5}
      />
      <SvgText {...commun} fill="none" stroke={CONTOUR} strokeWidth={14.5}>
        {texte}
      </SvgText>
      <SvgText {...commun} fill="none" stroke={CREME} strokeWidth={10.5}>
        {texte}
      </SvgText>
      <SvgText {...commun} fill={remplissage} stroke={CONTOUR} strokeWidth={2.4}>
        {texte}
      </SvgText>
      <SvgText {...commun} fill={`url(#${id}-hachure)`} opacity={opaciteHachure}>
        {texte}
      </SvgText>
    </Svg>
  );
}
