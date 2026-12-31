import {
  CATALOGUE,
  avancer,
  courant,
  creerHistorique,
  creerTirage,
  peutReculer,
  reculer,
  enigmesAffichables,
  enigmesPourAge,
  formaterDateDuJour,
  type AgeGroupe,
  type Aleatoire,
  type Enigme,
  type ModeTheme,
  type Palette,
} from '@animpartner/shared';
import {
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  AccessibilityInfo,
  Pressable,
  StyleSheet,
  Text,
  View,
  findNodeHandle,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, { useSharedValue } from 'react-native-reanimated';

import { POLICES } from '@/theme/polices';
import { useEntree } from '@/transitions/useEntree';

import { BoutonPrincipal, BoutonSecondaire } from './Boutons';
import { CarteEnigme, libelleEtiquette, type Cote, type Sens } from './CarteEnigme';
import { HAUTEUR_ETIQUETTE, LARGEUR_ETIQUETTE, type Face } from './Etiquette';
import { IconeDe, IconeEngrenage, IconeEntonnoir, IconeRetourner } from './icones';
import { FeuilleAge } from './FeuilleAge';
import { useGardeEveil } from '@/reglages/useGardeEveil';
import { FeuilleParametres } from './FeuilleParametres';
import { CadreFeuille } from './CadreFeuille';
import { Salutation } from './Salutation';
import { libelleEntonnoir } from './pastillesAge';

/** Agrandissement de l'étiquette dans la maquette, réduit si la place manque. */
const ECHELLE_ETIQUETTE = 1.1;

/** À l'ouverture de l'écran, l'étiquette et les boutons montent de cette hauteur. */
const MONTEE = 24;
/** L'étiquette attend la fin du fondu entre les écrans ; les boutons la suivent. */
const RETARD_ETIQUETTE_MS = 80;
const RETARD_ACTIONS_MS = 180;

/** Une étiquette du carrousel : la courante, ou celle qui sort pendant un glissement. */
type Carte = {
  cle: number;
  enigme: Enigme;
  /** Face voulue : quand elle change, l'étiquette se retourne. */
  face: Face;
  /** Côté par lequel elle entre en glissant ; `null` : déjà au centre. */
  entree: Cote | null;
  /** Côté par lequel elle sort ; `null` : c'est l'étiquette courante. */
  sortie: Cote | null;
};

/** Ce que la feuille des paramètres lit et change ; absent, l'engrenage n'est pas proposé. */
export type Parametres = {
  prenom: string | null;
  /** Reçoit le prénom nettoyé, vide quand l'animateur a vidé le champ. */
  onChangerPrenom: (prenom: string) => void;
  mode: ModeTheme;
  onChangerMode: (mode: ModeTheme) => void;
  /** Garder l'écran allumé tant que l'écran d'énigme est affiché. */
  ecranAllume: boolean;
  onChangerEcranAllume: (allume: boolean) => void;
  /** Efface les données du téléphone ; rejette si l'effacement échoue. */
  onToutEffacer: () => Promise<void>;
};

type Props = {
  palette: Palette;
  /** La scène du bandeau, à la largeur de l'écran. */
  bandeau: ReactNode;
  /** Énigmes à tirer ; par défaut, les énigmes validées du catalogue. */
  enigmes?: readonly Enigme[];
  /** Générateur aléatoire, injectable pour les tests. */
  aleatoire?: Aleatoire;
  /** Date affichée ; par défaut, celle du téléphone à l'ouverture. */
  maintenant?: Date;
  /** Prénom de l'animateur, ajouté à la salutation. */
  prenom?: string | null;
  /** Âge du plus jeune du groupe ; `null` ou absent : toutes les énigmes. */
  age?: number | null;
  /** Applique un nouvel âge (ou `null`) ; absent, le bouton de filtre n'est pas proposé. */
  onChangerAge?: (age: AgeGroupe) => void;
  /** Réglages de la feuille des paramètres, ouverte par l'engrenage. */
  parametres?: Parametres;
};

/** Les énigmes de l'âge ; si aucune ne convient, toutes (le tirage refuse une liste vide). */
function listePourAge(enigmes: readonly Enigme[], age: number | null): readonly Enigme[] {
  const filtrees = enigmesPourAge(enigmes, age);
  return filtrees.length > 0 ? filtrees : enigmes;
}

export function EcranEnigme({
  palette: p,
  bandeau,
  enigmes = enigmesAffichables(CATALOGUE),
  aleatoire,
  maintenant,
  prenom,
  age = null,
  onChangerAge,
  parametres,
}: Props) {
  // L'écran reste allumé tant que cet écran est monté, feuille des paramètres ouverte comprise.
  useGardeEveil(parametres?.ecranAllume ?? false);
  // Le tirage et la première énigme naissent ensemble : si React appelle l'initialiseur
  // deux fois (mode strict), il garde un couple cohérent et n'en saute aucune.
  const [{ tirer, premiere }, setTirage] = useState(() => {
    const tirage = creerTirage(listePourAge(enigmes, age), aleatoire);
    return { tirer: tirage, premiere: tirage() };
  });
  const [cartes, setCartes] = useState<Carte[]>(() => [
    { cle: 0, enigme: premiere, face: 'recto', entree: null, sortie: null },
  ]);
  // Les énigmes vues pendant la session, pour revenir en arrière.
  const [historique, setHistorique] = useState(() => creerHistorique(premiere));
  // La face dont les boutons s'affichent : elle change à la fin de chaque animation.
  const [face, setFace] = useState<Face>('recto');
  // Verrou commun au retournement, au glissement et au geste : un appui pendant une
  // animation est ignoré. Une ref, pour que deux appuis dans la même image ne passent pas
  // tous les deux, doublée d'une valeur partagée que le geste lit sur le thread de
  // l'interface.
  const occupe = useRef(false);
  const verrou = useSharedValue(false);
  const verrouiller = () => {
    occupe.current = true;
    verrou.set(true);
  };
  const liberer = () => {
    occupe.current = false;
    verrou.set(false);
  };
  const prochaineCle = useRef(1);
  // Quand l'âge change, un nouveau tirage démarre sur la liste filtrée. L'énigme affichée
  // reste si elle convient ; sinon la première du nouveau tirage la remplace, au recto.
  const ageApplique = useRef(age);
  /* eslint-disable react-hooks/set-state-in-effect -- le tirage doit repartir quand le réglage change */
  useEffect(() => {
    if (age === ageApplique.current) return;
    ageApplique.current = age;
    const liste = listePourAge(enigmes, age);
    const actuelle = courant(historique);
    if (liste.includes(actuelle)) {
      // L'énigme affichée compte comme déjà vue : le nouveau tirage ne la redonne pas d'abord.
      const autres = liste.filter((e) => e !== actuelle);
      setTirage({
        tirer: creerTirage(autres.length > 0 ? autres : liste, aleatoire),
        premiere: actuelle,
      });
      setHistorique(creerHistorique(actuelle));
    } else {
      const tirage = creerTirage(liste, aleatoire);
      const nouvelle = tirage();
      setTirage({ tirer: tirage, premiere: nouvelle });
      setHistorique(creerHistorique(nouvelle));
      setCartes([
        {
          cle: prochaineCle.current++,
          enigme: nouvelle,
          face: 'recto',
          entree: null,
          sortie: null,
        },
      ]);
      setFace('recto');
      liberer();
    }
    // Seul un changement d'âge relance le tirage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [age]);
  /* eslint-enable react-hooks/set-state-in-effect */
  const { width: largeurFenetre } = useWindowDimensions();
  // Recalculée à chaque rendu : EcranDuMoment la rafraîchit au retour au premier plan.
  const date = formaterDateDuJour(maintenant ?? new Date());
  const [filtreOuvert, setFiltreOuvert] = useState(false);
  const [parametresOuverts, setParametresOuverts] = useState(false);
  const entonnoir = useRef<ComponentRef<typeof View>>(null);
  const engrenage = useRef<ComponentRef<typeof View>>(null);
  const entreeEtiquette = useEntree({ montee: MONTEE, delaiMs: RETARD_ETIQUETTE_MS });
  const entreeActions = useEntree({ montee: MONTEE, delaiMs: RETARD_ACTIONS_MS });
  const [zone, setZone] = useState({ largeur: 0, hauteur: 0 });

  const retourner = (vers: Face) => {
    // Déjà sur cette face : aucune animation ne rendrait le verrou.
    if (occupe.current || vers === face) return;
    verrouiller();
    setCartes((cs) => cs.map((c) => (c.sortie ? c : { ...c, face: vers })));
  };

  const surRetournee = (carte: Carte, arrivee: Face) => {
    liberer();
    setFace(arrivee);
    if (arrivee === 'verso') {
      AccessibilityInfo.announceForAccessibility(
        `Réponse\u00a0: ${carte.enigme.reponse}. ${carte.enigme.explication}`,
      );
    }
  };

  /**
   * Change d'énigme : la suivante (déjà vue après un retour en arrière, sinon tirée) entre
   * par la droite, la précédente par la gauche. L'étiquette courante sort de l'autre côté,
   * telle quelle (au verso si la réponse est affichée) ; la nouvelle arrive au recto.
   * `verrouPris` : le geste tient déjà le verrou.
   */
  const changer = (sens: Sens, verrouPris = false) => {
    if (!verrouPris && occupe.current) return;
    const suivant = sens === 'suivante' ? avancer(historique, tirer) : reculer(historique);
    if (suivant === historique) {
      // Rien avant la première énigme.
      if (verrouPris) liberer();
      return;
    }
    verrouiller();
    setHistorique(suivant);
    const versLaGauche = sens === 'suivante';
    const nouvelle: Carte = {
      cle: prochaineCle.current++,
      enigme: courant(suivant),
      face: 'recto',
      entree: versLaGauche ? 'droite' : 'gauche',
      sortie: null,
    };
    setCartes((cs) => [
      ...cs.map((c) => ({ ...c, sortie: c.sortie ?? (versLaGauche ? 'gauche' : 'droite') })),
      nouvelle,
    ]);
  };

  const autreEnigme = () => changer('suivante');

  const surEntree = (carte: Carte) => {
    liberer();
    setFace('recto');
    // L'étiquette qui avait le focus du lecteur d'écran est partie : on lit la nouvelle.
    AccessibilityInfo.announceForAccessibility(libelleEtiquette(carte.enigme, 'recto'));
  };

  const surSortie = (cle: number) => setCartes((cs) => cs.filter((c) => c.cle !== cle));

  const surMesure = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setZone({ largeur: width, hauteur: height });
  };
  // L'étiquette garde l'échelle de la maquette tant qu'elle tient dans sa zone.
  const echelle =
    zone.hauteur > 0
      ? Math.min(
          ECHELLE_ETIQUETTE,
          zone.hauteur / HAUTEUR_ETIQUETTE,
          zone.largeur / LARGEUR_ETIQUETTE,
        )
      : ECHELLE_ETIQUETTE;
  // Assez pour quitter l'écran : l'étiquette est centrée et moins large que la fenêtre.
  // Divisée par l'échelle, car le décalage s'applique dans le repère de l'étiquette.
  const distance = largeurFenetre / echelle;

  return (
    <CadreFeuille
      palette={p}
      bandeau={bandeau}
      superposition={
        <>
          {onChangerAge ? (
            <FeuilleAge
              palette={p}
              enigmes={enigmes}
              age={age}
              ouvert={filtreOuvert}
              onValider={(nouvelAge) => {
                onChangerAge(nouvelAge);
                setFiltreOuvert(false);
              }}
              onFermer={() => setFiltreOuvert(false)}
              onFermee={() => {
                // Le focus du lecteur d'écran revient sur l'entonnoir.
                const noeud = entonnoir.current ? findNodeHandle(entonnoir.current) : null;
                if (noeud) AccessibilityInfo.setAccessibilityFocus(noeud);
              }}
            />
          ) : null}
          {parametres ? (
            <FeuilleParametres
              palette={p}
              ouvert={parametresOuverts}
              prenom={parametres.prenom}
              onChangerPrenom={parametres.onChangerPrenom}
              mode={parametres.mode}
              onChangerMode={parametres.onChangerMode}
              ecranAllume={parametres.ecranAllume}
              onChangerEcranAllume={parametres.onChangerEcranAllume}
              onToutEffacer={parametres.onToutEffacer}
              onFermer={() => setParametresOuverts(false)}
              onFermee={() => {
                // Le focus du lecteur d'écran revient sur l'engrenage.
                const noeud = engrenage.current ? findNodeHandle(engrenage.current) : null;
                if (noeud) AccessibilityInfo.setAccessibilityFocus(noeud);
              }}
            />
          ) : null}
        </>
      }
    >
      <View style={styles.entete}>
        <Salutation palette={p} prenom={prenom} date={date} />
        {parametres || onChangerAge ? (
          <View style={styles.colonneDroite}>
            {parametres ? (
              <BoutonRond
                palette={p}
                libelle="Paramètres"
                refBouton={engrenage}
                onPress={() => setParametresOuverts(true)}
              >
                <IconeEngrenage taille={22} couleur={p.encre} />
              </BoutonRond>
            ) : null}
            {onChangerAge ? (
              <BoutonEntonnoir
                palette={p}
                age={age}
                refBouton={entonnoir}
                onPress={() => setFiltreOuvert(true)}
              />
            ) : null}
          </View>
        ) : null}
      </View>

      <Animated.View
        testID="entree-etiquette"
        style={[styles.zoneEtiquette, entreeEtiquette]}
        onLayout={surMesure}
      >
        <View style={[styles.pile, { transform: [{ scale: echelle }] }]}>
          {cartes.map((c) => (
            <CarteEnigme
              key={c.cle}
              enigme={c.enigme}
              palette={p}
              face={c.face}
              entree={c.entree}
              sortie={c.sortie}
              largeurEcran={largeurFenetre}
              distance={distance}
              peutReculer={peutReculer(historique)}
              verrou={verrou}
              onVerrouPris={() => (occupe.current = true)}
              onVerrouRendu={() => (occupe.current = false)}
              onBalayee={(sens) => changer(sens, true)}
              onAction={(sens) => changer(sens)}
              onRetournee={(arrivee) => surRetournee(c, arrivee)}
              onEntree={() => surEntree(c)}
              onSortie={() => surSortie(c.cle)}
            />
          ))}
        </View>
      </Animated.View>

      <Animated.View testID="entree-actions" style={[styles.actions, entreeActions]}>
        {face === 'recto' ? (
          <>
            <BoutonPrincipal
              palette={p}
              libelle="Voir la réponse"
              icone={<IconeRetourner taille={20} couleur={p.bouton_texte} />}
              onPress={() => retourner('verso')}
            />
            <BoutonSecondaire
              palette={p}
              libelle="Une autre énigme"
              icone={<IconeDe taille={18} couleur={p.lien} />}
              onPress={autreEnigme}
            />
          </>
        ) : (
          <>
            <BoutonPrincipal
              palette={p}
              libelle="Une autre énigme"
              icone={<IconeDe taille={20} couleur={p.bouton_texte} />}
              onPress={autreEnigme}
            />
            <BoutonSecondaire
              palette={p}
              libelle="Revoir l'énigme"
              icone={<IconeRetourner taille={18} couleur={p.lien} />}
              onPress={() => retourner('recto')}
            />
          </>
        )}
      </Animated.View>
    </CadreFeuille>
  );
}

/** Bouton rond de 46 px (zone tactile de 48 px) des en-têtes : l'engrenage. */
function BoutonRond({
  palette: p,
  libelle,
  refBouton,
  onPress,
  children,
}: {
  palette: Palette;
  libelle: string;
  refBouton: RefObject<ComponentRef<typeof View> | null>;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      ref={refBouton}
      accessibilityRole="button"
      accessibilityLabel={libelle}
      hitSlop={1}
      onPress={onPress}
      style={({ pressed }) => [
        styles.entonnoir,
        {
          backgroundColor: p.engrenage_fond,
          borderColor: p.engrenage_bord,
          boxShadow: `1px 1.5px 0px ${p.ombre_bouton}`,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      {children}
    </Pressable>
  );
}

/** Bouton rond de l'entonnoir, du style de l'engrenage ; un badge porte l'âge réglé. */
function BoutonEntonnoir({
  palette: p,
  age,
  refBouton,
  onPress,
}: {
  palette: Palette;
  age: AgeGroupe;
  refBouton: RefObject<ComponentRef<typeof View> | null>;
  onPress: () => void;
}) {
  return (
    <Pressable
      ref={refBouton}
      accessibilityRole="button"
      accessibilityLabel={libelleEntonnoir(age)}
      hitSlop={1}
      onPress={onPress}
      style={({ pressed }) => [
        styles.entonnoir,
        {
          backgroundColor: p.engrenage_fond,
          borderColor: p.engrenage_bord,
          boxShadow: `1px 1.5px 0px ${p.ombre_bouton}`,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <IconeEntonnoir taille={22} couleur={p.encre} />
      {age !== null ? (
        <View
          testID="badge-age"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[
            styles.badge,
            {
              backgroundColor: p.bouton,
              borderColor: p.engrenage_fond,
            },
          ]}
        >
          <Text style={[styles.texteBadge, { color: p.bouton_texte }]}>{age}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  entete: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  colonneDroite: { gap: 10 },
  entonnoir: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.4,
    borderRadius: 999,
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: 999,
  },
  texteBadge: { fontFamily: POLICES.nunito800, fontSize: 11 },
  zoneEtiquette: {
    flex: 1,
    minHeight: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pile: { width: LARGEUR_ETIQUETTE, height: HAUTEUR_ETIQUETTE },
  actions: { gap: 4 },
});
