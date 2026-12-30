import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle } from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';

import { useIdSvg } from '@/svg/useIdSvg';

import { HAUTEUR_BANDEAU, LARGEUR_BANDEAU } from './dimensions';
import { aller, entre } from './noel';
import {
  angleOreille,
  type Boite,
  ETOILES,
  NUAGE,
  OREILLE,
  PAPILLON,
  PENDULE,
  PENDULES,
  PETALES,
  RAYONS,
  SCINTILLEMENT,
  TULIPE,
  TULIPES,
} from './paques';
import * as D from './paquesDecor';
import { useAnimationsActives, useBoucle } from './useBoucle';

// Scène de Pâques : ciel jaune beurre hachuré, soleil à rayons, collines et prairie vert
// tendre, lapin assis près d'un panier d'œufs, cinq œufs suspendus, quatre tulipes, un
// papillon et des pétales qui tombent. Reprise de design/propositions/06-paques/bandeau.html :
// le dessin vient de la planche (paquesDecor.ts) et chaque élément animé vit dans sa propre
// petite vue, déplacée par transformation et opacité sur le thread de l'interface : le décor
// ne se redessine jamais. Avec la réduction des animations du système, rien ne bouge.

type Props = {
  /** Largeur affichée ; la hauteur suit en gardant les proportions de la planche. */
  largeur: number;
};

// ease-in-out CSS : cubic-bezier(.42, 0, .58, 1).
const ease = Easing.bezier(0.42, 0, 0.58, 1).factory();

type Style = ReturnType<typeof useAnimatedStyle> | undefined;

/** Un morceau de la planche (SVG en texte), posé dans la boîte `b` du viewBox 390 × 200. */
function Morceau({
  k,
  b,
  xml,
  prefixe,
  style,
  testID,
  testIDSvg,
}: {
  k: number;
  b: Boite;
  xml: string;
  prefixe: string;
  style?: Style;
  testID?: string;
  /** Identifiant du dessin lui-même (largeur et hauteur affichées), pour les tests. */
  testIDSvg?: string;
}) {
  return (
    <Animated.View
      pointerEvents="none"
      testID={testID}
      style={[
        {
          position: 'absolute',
          left: b.x * k,
          top: b.y * k,
          width: b.l * k,
          height: b.h * k,
          transformOrigin: [b.origine[0] * k, b.origine[1] * k, 0],
        },
        style,
      ]}
    >
      <SvgXml
        testID={testIDSvg}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        width={b.l * k}
        height={b.h * k}
        xml={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x} ${b.y} ${b.l} ${b.h}" fill="none">${xml.replaceAll('__P__', prefixe)}</svg>`}
      />
    </Animated.View>
  );
}

type Commun = { k: number; p: string; actif: boolean };

function Etoile({ k, p, actif, i }: Commun & { i: number }) {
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
  const b: Boite = { x: e.x - 8, y: e.y - 8, l: 16, h: 16, origine: [8, 8] };
  return (
    <Morceau
      k={k}
      b={b}
      xml={i === 0 ? D.SCINT0 : D.SCINT1}
      prefixe={p}
      style={style}
      testID={`paques-etoile-${i}`}
    />
  );
}

function Rayons({ k, p, actif }: Commun) {
  const phase = useBoucle(RAYONS.duree, 0, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    return { transform: [{ rotate: `${phase.value * 360}deg` }] };
  });
  return (
    <Morceau
      k={k}
      b={RAYONS.boite}
      xml={D.RAYONS}
      prefixe={p}
      style={style}
      testID="paques-rayons"
    />
  );
}

function Nuage({ k, p, actif }: Commun) {
  const phase = useBoucle(NUAGE.duree * 2, 0, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = ease(aller(phase.value));
    return { transform: [{ translateX: entre(-NUAGE.derive, NUAGE.derive, u) * k }] };
  });
  return (
    <Morceau k={k} b={NUAGE.boite} xml={D.NUAGE} prefixe={p} style={style} testID="paques-nuage" />
  );
}

function Papillon({ k, p, actif }: Commun) {
  const phase = useBoucle(PAPILLON.duree * 2, 0, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = ease(aller(phase.value));
    return {
      transform: [
        { translateX: entre(0, PAPILLON.decalage.x, u) * k },
        { translateY: entre(0, PAPILLON.decalage.y, u) * k },
        { scaleX: entre(1, PAPILLON.echelleFin, u) },
      ],
    };
  });
  return (
    <Morceau
      k={k}
      b={PAPILLON.boite}
      xml={D.PAPILLON}
      prefixe={p}
      style={style}
      testID="paques-papillon"
    />
  );
}

function Oreille({ k, p, actif }: Commun) {
  const phase = useBoucle(OREILLE.duree, 0, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    return { transform: [{ rotate: `${angleOreille(phase.value, ease)}deg` }] };
  });
  return (
    <Morceau
      k={k}
      b={OREILLE.boite}
      xml={D.OREILLE}
      prefixe={p}
      style={style}
      testID="paques-oreille"
    />
  );
}

const XML_PENDULES = [D.PENDULE0, D.PENDULE1, D.PENDULE2, D.PENDULE3, D.PENDULE4];

function Pendule({ k, p, actif, i }: Commun & { i: number }) {
  const o = PENDULES[i]!;
  const phase = useBoucle(o.duree * 2, o.delai, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = ease(aller(phase.value));
    return { transform: [{ rotate: `${entre(-PENDULE.degres, PENDULE.degres, u)}deg` }] };
  });
  const b: Boite = {
    x: o.x - PENDULE.demiLargeur,
    y: o.y,
    l: 2 * PENDULE.demiLargeur,
    h: PENDULE.hauteur,
    origine: [PENDULE.demiLargeur, 0],
  };
  return (
    <Morceau
      k={k}
      b={b}
      xml={XML_PENDULES[i]!}
      prefixe={p}
      style={style}
      testID={`paques-pendule-${i}`}
    />
  );
}

const XML_TULIPES = [D.TULIPE0, D.TULIPE1, D.TULIPE2, D.TULIPE3];

function Tulipe({ k, p, actif, i }: Commun & { i: number }) {
  const t = TULIPES[i]!;
  const phase = useBoucle(t.duree * 2, t.delai, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    const u = ease(aller(phase.value));
    return { transform: [{ rotate: `${entre(-TULIPE.degres, TULIPE.degres, u)}deg` }] };
  });
  const b: Boite = {
    x: t.x - TULIPE.demiLargeur,
    y: t.y - TULIPE.montee,
    l: 2 * TULIPE.demiLargeur,
    h: TULIPE.hauteur,
    origine: [TULIPE.demiLargeur, TULIPE.montee],
  };
  return (
    <Morceau
      k={k}
      b={b}
      xml={XML_TULIPES[i]!}
      prefixe={p}
      style={style}
      testID={`paques-tulipe-${i}`}
    />
  );
}

function Petales({ k, p, actif }: Commun) {
  const phase = useBoucle(PETALES.duree, 0, actif);
  const style = useAnimatedStyle(() => {
    if (!actif) return {};
    return { transform: [{ translateY: phase.value * PETALES.distance * k }] };
  });
  // Deux couches, la seconde 200 px plus haut : au bout de la chute, elle prend la place de la première.
  const xml = `${D.PETALES}<g transform="translate(0 ${-PETALES.distance})">${D.PETALES}</g>`;
  const b: Boite = {
    x: 0,
    y: -PETALES.distance,
    l: LARGEUR_BANDEAU,
    h: 2 * PETALES.distance,
    origine: [0, 0],
  };
  return <Morceau k={k} b={b} xml={xml} prefixe={p} style={style} testID="paques-petales" />;
}

export function BandeauPaques({ largeur }: Props) {
  const p = useIdSvg('paques');
  const actif = useAnimationsActives();
  const k = largeur / LARGEUR_BANDEAU;
  const hauteur = (largeur * HAUTEUR_BANDEAU) / LARGEUR_BANDEAU;
  const c = { k, p, actif };
  const fixe = (xml: string, testIDSvg?: string) => (
    <Morceau
      k={k}
      b={{ x: 0, y: 0, l: LARGEUR_BANDEAU, h: HAUTEUR_BANDEAU, origine: [0, 0] }}
      xml={xml}
      prefixe={p}
      testIDSvg={testIDSvg}
    />
  );

  return (
    <View
      style={{ width: largeur, height: hauteur, overflow: 'hidden' }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {fixe(D.FOND, 'bandeau-paques')}
      <Rayons {...c} />
      {fixe(D.SOLEIL)}
      <Nuage {...c} />
      {ETOILES.map((_, i) => (
        <Etoile key={`e${i}`} {...c} i={i} />
      ))}
      {fixe(D.SOL)}
      <Papillon {...c} />
      {fixe(D.OEUFS + D.LAPIN1)}
      <Oreille {...c} />
      {fixe(D.LAPIN2)}
      {TULIPES.map((_, i) => (
        <Tulipe key={`t${i}`} {...c} i={i} />
      ))}
      {PENDULES.map((_, i) => (
        <Pendule key={`p${i}`} {...c} i={i} />
      ))}
      <Petales {...c} />
    </View>
  );
}
