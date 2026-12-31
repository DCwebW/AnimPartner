import {
  PRENOM_MAX,
  idOptionDuMode,
  nettoyerPrenom,
  nomDuMode,
  optionsTheme,
  type ModeTheme,
  type Palette,
} from '@animpartner/shared';
import { useEffect, useRef, useState, type ComponentRef, type RefObject } from 'react';
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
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

import { POLICES } from '@/theme/polices';
import { apresAffichage } from '@/transitions/apresAffichage';

import { BoutonPrincipal, BoutonSecondaire } from './Boutons';
import { ChoixTheme } from './ChoixTheme';
import { FeuilleModale } from './FeuilleModale';
import { IconeChevron, IconeCorbeille, IconeFermer, IconeInfo, IconeTelephone } from './icones';
import { Interrupteur } from './Interrupteur';
import { Papier } from './Papier';
import { VoletAPropos } from './VoletAPropos';

const DUREE_GLISSEMENT_MS = 340;
const DUREE_FONDU_MS = 160;
/** Le volet Thème se prépare après l'ouverture de la feuille, une fois qu'elle ne bouge plus. */
const PREPARATION_THEME_MS = 700;
/** Part de la hauteur de la fenêtre que prend le volet Thème. */
const PART_VOLET_THEME = 0.78;
/** Hauteur du volet « À propos » avant sa mesure. */
const HAUTEUR_APROPOS_ESTIMEE = 372;

type Volet = 'parametres' | 'theme' | 'apropos';

type Props = {
  /** Palette du thème affiché. */
  palette: Palette;
  ouvert: boolean;
  /** Prénom enregistré, ou `null`. */
  prenom: string | null;
  /** Reçoit le prénom nettoyé ; chaîne vide : l'animateur a vidé le champ. */
  onChangerPrenom: (prenom: string) => void;
  /** Le mode de thème appliqué. */
  mode: ModeTheme;
  onChangerMode: (mode: ModeTheme) => void;
  /** Garder l'écran allumé pendant la lecture des énigmes. */
  ecranAllume: boolean;
  onChangerEcranAllume: (allume: boolean) => void;
  /** Efface les données du téléphone ; rejette si l'effacement échoue. */
  onToutEffacer: () => Promise<void>;
  onFermer: () => void;
  /** La feuille est complètement fermée : le focus peut revenir à l'engrenage. */
  onFermee: () => void;
};

/**
 * Feuille des paramètres, ouverte par l'engrenage par-dessus l'écran d'énigme : un volet
 * Paramètres (prénom, thème) et un volet Thème, qui glissent l'un à la place de l'autre.
 */
export function FeuilleParametres({
  palette: p,
  ouvert,
  prenom,
  onChangerPrenom,
  mode,
  onChangerMode,
  ecranAllume,
  onChangerEcranAllume,
  onToutEffacer,
  onFermer,
  onFermee,
}: Props) {
  const insets = useSafeAreaInsets();
  const { height: hauteurFenetre } = useWindowDimensions();
  const reduit = useReducedMotion();
  const [volet, setVolet] = useState<Volet>('parametres');
  const [enTransition, setEnTransition] = useState(false);
  // Le volet Thème dessine le bandeau de chaque thème : monté avec la feuille, il figerait
  // son ouverture.
  const [themeMonte, setThemeMonte] = useState(false);
  const annulerDepart = useRef<() => void>(() => {});
  const [saisie, setSaisie] = useState(prenom ?? '');
  const [choix, setChoix] = useState(() => idDuMode(mode));
  const [confirmer, setConfirmer] = useState(false);
  const [echecEffacement, setEchecEffacement] = useState(false);
  const [largeur, setLargeur] = useState(0);
  const [hauteurParametres, setHauteurParametres] = useState(0);
  const [hauteurAPropos, setHauteurAPropos] = useState(HAUTEUR_APROPOS_ESTIMEE);
  const progression = useSharedValue(0);
  const progressionAPropos = useSharedValue(0);
  const titreParametres = useRef<ComponentRef<typeof Text>>(null);
  const titreTheme = useRef<ComponentRef<typeof Text>>(null);
  const titreAPropos = useRef<ComponentRef<typeof Text>>(null);

  const hauteurTheme = Math.round(hauteurFenetre * PART_VOLET_THEME - insets.top);

  // À chaque ouverture : retour au volet Paramètres, saisie et sélection repartent des valeurs
  // enregistrées (une sélection non appliquée est abandonnée).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    annulerDepart.current();
    if (!ouvert) return;
    setThemeMonte(false);
    const preparation = setTimeout(() => setThemeMonte(true), PREPARATION_THEME_MS);
    setVolet('parametres');
    setEnTransition(false);
    progression.set(0);
    progressionAPropos.set(0);
    setSaisie(prenom ?? '');
    setChoix(idDuMode(mode));
    setConfirmer(false);
    setEchecEffacement(false);
    return () => clearTimeout(preparation);
    // Seule l'ouverture réinitialise.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvert]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const enregistrerPrenom = () => {
    const nettoye = nettoyerPrenom(saisie);
    setSaisie(nettoye);
    if (nettoye !== (prenom ?? '')) onChangerPrenom(nettoye);
  };

  const fermer = () => {
    enregistrerPrenom();
    onFermer();
  };

  const toutEffacer = async () => {
    try {
      await onToutEffacer();
    } catch {
      setEchecEffacement(true);
      return;
    }
    // Le champ est vidé avant la fermeture : elle ne doit pas réécrire l'ancien prénom.
    setSaisie('');
    setConfirmer(false);
    onFermer();
  };

  const focaliser = (titre: typeof titreParametres) => {
    const noeud = titre.current ? findNodeHandle(titre.current) : null;
    if (noeud) AccessibilityInfo.setAccessibilityFocus(noeud);
  };

  const finTransition = (vers: Volet) => {
    setEnTransition(false);
    focaliser(vers === 'theme' ? titreTheme : vers === 'apropos' ? titreAPropos : titreParametres);
  };

  const aller = (vers: Volet) => {
    if (vers === volet) return;
    if (vers === 'theme') {
      enregistrerPrenom();
      // La sélection repart du mode appliqué à chaque ouverture du volet.
      setChoix(idDuMode(mode));
      setThemeMonte(true);
    }
    if (vers === 'apropos') enregistrerPrenom();
    setVolet(vers);
    setEnTransition(true);
    const duree = reduit ? DUREE_FONDU_MS : DUREE_GLISSEMENT_MS;
    // La fonction de fin est écrite directement en argument : placée dans une condition
    // (`fin ? … : undefined`), Babel n'en fait pas un worklet et l'app se ferme sur téléphone.
    const minuterie = (cible: number, signalerFin: boolean) =>
      withTiming(cible, { duration: duree, easing: Easing.inOut(Easing.cubic) }, (fini) => {
        if (fini && signalerFin) runOnJS(finTransition)(vers);
      });
    // Un seul volet à la fois s'écarte du volet Paramètres ; l'autre reste à 0. Seul celui qui
    // bouge signale la fin : une animation de 0 à 0 se termine aussitôt.
    const bougeAPropos = vers === 'apropos' || volet === 'apropos';
    annulerDepart.current();
    annulerDepart.current = apresAffichage(() => {
      progression.set(minuterie(vers === 'theme' ? 1 : 0, !bougeAPropos));
      progressionAPropos.set(minuterie(vers === 'apropos' ? 1 : 0, bougeAPropos));
    });
  };

  const appliquer = () => {
    const option = optionDe(choix);
    if (option) onChangerMode(option);
    aller('parametres');
  };

  // Le contenu glisse vers la droite, le volet appelé arrive par la gauche. Avec la
  // réduction des animations, un fondu remplace le glissement.
  const styleParametres = useAnimatedStyle(() =>
    reduit
      ? { opacity: 1 - Math.max(progression.get(), progressionAPropos.get()) }
      : {
          transform: [
            { translateX: Math.max(progression.get(), progressionAPropos.get()) * largeur },
          ],
        },
  );
  const styleTheme = useAnimatedStyle(() =>
    reduit
      ? { opacity: progression.get() }
      : { transform: [{ translateX: (progression.get() - 1) * largeur }] },
  );
  const styleAPropos = useAnimatedStyle(() =>
    reduit
      ? { opacity: progressionAPropos.get() }
      : { transform: [{ translateX: (progressionAPropos.get() - 1) * largeur }] },
  );
  const styleHauteur = useAnimatedStyle(() =>
    hauteurParametres > 0
      ? {
          height:
            hauteurParametres +
            progression.get() * (hauteurTheme - hauteurParametres) +
            progressionAPropos.get() * (hauteurAPropos - hauteurParametres),
        }
      : {},
  );

  const cacheParametres = volet !== 'parametres';
  const cacheTheme = volet !== 'theme';
  const cacheAPropos = volet !== 'apropos';

  return (
    <FeuilleModale
      testID="modale-parametres"
      palette={p}
      ouvert={ouvert}
      onFermer={fermer}
      onFermee={onFermee}
      libelleVoile="Fermer les paramètres"
      refFocus={titreParametres}
      surRetourAndroid={() => (volet !== 'parametres' ? aller('parametres') : fermer())}
    >
      <Animated.View
        style={[styles.volets, styleHauteur]}
        onLayout={(e) => setLargeur(e.nativeEvent.layout.width)}
      >
        <Animated.View
          style={[
            styles.volet,
            styleParametres,
            // Le volet caché ne se lit pas et ne s'atteint pas au clavier : il quitte l'arbre.
            cacheParametres && !enTransition ? styles.absent : null,
          ]}
          accessibilityElementsHidden={cacheParametres}
          importantForAccessibility={cacheParametres ? 'no-hide-descendants' : 'auto'}
          pointerEvents={cacheParametres ? 'none' : 'auto'}
          onLayout={(e) => {
            const h = e.nativeEvent.layout.height;
            if (h > 0) setHauteurParametres(h);
          }}
        >
          <VoletParametres
            palette={p}
            titre={titreParametres}
            saisie={saisie}
            onSaisir={setSaisie}
            onEnregistrer={enregistrerPrenom}
            nomTheme={nomDuMode(mode)}
            ecranAllume={ecranAllume}
            onChangerEcranAllume={onChangerEcranAllume}
            confirmer={confirmer}
            echecEffacement={echecEffacement}
            onDemanderEffacement={() => {
              setEchecEffacement(false);
              setConfirmer(true);
            }}
            onAnnulerEffacement={() => {
              setEchecEffacement(false);
              setConfirmer(false);
            }}
            onToutEffacer={toutEffacer}
            onFermer={fermer}
            onThemes={() => aller('theme')}
            onAPropos={() => aller('apropos')}
          />
        </Animated.View>

        <Animated.View
          style={[styles.volet, styleTheme, cacheTheme && !enTransition ? styles.absent : null]}
          accessibilityElementsHidden={cacheTheme}
          importantForAccessibility={cacheTheme ? 'no-hide-descendants' : 'auto'}
          pointerEvents={cacheTheme ? 'none' : 'auto'}
        >
          {themeMonte ? (
            <ChoixTheme
              palette={p}
              titre={titreTheme}
              mode={mode}
              choix={choix}
              hauteur={hauteurTheme}
              onChoisir={setChoix}
              onAppliquer={appliquer}
              onRetour={() => aller('parametres')}
            />
          ) : null}
        </Animated.View>

        <Animated.View
          style={[styles.volet, styleAPropos, cacheAPropos && !enTransition ? styles.absent : null]}
          accessibilityElementsHidden={cacheAPropos}
          importantForAccessibility={cacheAPropos ? 'no-hide-descendants' : 'auto'}
          pointerEvents={cacheAPropos ? 'none' : 'auto'}
          onLayout={(e) => {
            const h = e.nativeEvent.layout.height;
            if (h > 0) setHauteurAPropos(h);
          }}
        >
          <VoletAPropos palette={p} titre={titreAPropos} onRetour={() => aller('parametres')} />
        </Animated.View>
      </Animated.View>
    </FeuilleModale>
  );
}

const idDuMode = idOptionDuMode;

/** Le mode qui correspond à l'identifiant d'une option. */
function optionDe(id: string): ModeTheme | null {
  return optionsTheme().find((o) => o.id === id)?.mode ?? null;
}

function VoletParametres({
  palette: p,
  titre,
  saisie,
  onSaisir,
  onEnregistrer,
  nomTheme,
  ecranAllume,
  onChangerEcranAllume,
  confirmer,
  echecEffacement,
  onDemanderEffacement,
  onAnnulerEffacement,
  onToutEffacer,
  onFermer,
  onThemes,
  onAPropos,
}: {
  palette: Palette;
  titre: RefObject<ComponentRef<typeof Text> | null>;
  saisie: string;
  onSaisir: (s: string) => void;
  onEnregistrer: () => void;
  nomTheme: string;
  ecranAllume: boolean;
  onChangerEcranAllume: (allume: boolean) => void;
  confirmer: boolean;
  echecEffacement: boolean;
  onDemanderEffacement: () => void;
  onAnnulerEffacement: () => void;
  onToutEffacer: () => void;
  onFermer: () => void;
  onThemes: () => void;
  onAPropos: () => void;
}) {
  const texteConfirmation = useRef<ComponentRef<typeof Text>>(null);

  // Le focus du lecteur d'écran va sur le texte de confirmation quand il apparaît.
  useEffect(() => {
    // `findNodeHandle` n'existe pas sur le web : y lever une erreur dans un effet ferait planter l'écran.
    if (!confirmer || Platform.OS === 'web') return;
    const noeud = texteConfirmation.current ? findNodeHandle(texteConfirmation.current) : null;
    if (noeud) AccessibilityInfo.setAccessibilityFocus(noeud);
  }, [confirmer]);

  return (
    <View style={styles.contenuVolet}>
      <View style={styles.ligneTitre}>
        <Text ref={titre} accessibilityRole="header" style={[styles.titre, { color: p.encre }]}>
          Paramètres
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fermer les paramètres"
          onPress={onFermer}
          hitSlop={1}
          style={({ pressed }) => [
            styles.rond,
            {
              backgroundColor: p.engrenage_fond,
              borderColor: p.engrenage_bord,
              boxShadow: `1px 1.5px 0px ${p.ombre_bouton}`,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <IconeFermer taille={20} couleur={p.encre} />
        </Pressable>
      </View>

      <View style={styles.groupeChamp}>
        <Text style={[styles.etiquetteChamp, { color: p.encre }]}>Ton prénom</Text>
        <TextInput
          accessibilityLabel="Ton prénom"
          accessibilityHint="Il s’affiche dans le bonjour, en haut de l’écran."
          value={saisie}
          onChangeText={onSaisir}
          onBlur={onEnregistrer}
          onSubmitEditing={onEnregistrer}
          maxLength={PRENOM_MAX}
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="done"
          style={[
            styles.champ,
            { color: p.encre, backgroundColor: p.feuille, borderColor: p.engrenage_bord },
          ]}
        />
        <Text style={[styles.aideChamp, { color: p.encre2 }]}>
          Il s’affiche dans le bonjour, en haut de l’écran.
        </Text>
      </View>

      <View style={styles.rangees}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Changer de thème. Actuel : ${nomTheme}`}
          onPress={onThemes}
          style={({ pressed }) => [
            styles.rangee,
            {
              minHeight: 68,
              backgroundColor: p.feuille,
              borderColor: p.engrenage_bord,
              boxShadow: `1px 1.5px 0px ${p.ombre_bouton}`,
              opacity: pressed ? 0.8 : 1,
              borderTopLeftRadius: 22,
              borderTopRightRadius: 26,
              borderBottomRightRadius: 21,
              borderBottomLeftRadius: 25,
            },
          ]}
        >
          <Papier palette={p} />
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={styles.pastilles}
          >
            {[p.fond_scene, p.bouton, p.feuille].map((couleur, i) => (
              <View
                key={i}
                style={[
                  styles.pastille,
                  {
                    backgroundColor: couleur,
                    borderColor: p.engrenage_bord,
                    boxShadow: `0px 0px 0px 1.5px ${p.engrenage_fond}`,
                    zIndex: 3 - i,
                  },
                ]}
              />
            ))}
          </View>
          <View style={styles.textesRangee}>
            <Text style={[styles.titreRangee, { color: p.encre }]}>Changer de thème</Text>
            <Text style={[styles.sousTitreRangee, { color: p.encre2 }]}>Actuel : {nomTheme}</Text>
          </View>
          <IconeChevron taille={22} couleur={p.lien} />
        </Pressable>

        <Pressable
          accessibilityRole="switch"
          accessibilityLabel="Garder l’écran allumé"
          accessibilityHint="Pendant la lecture des énigmes"
          accessibilityState={{ checked: ecranAllume }}
          onPress={() => onChangerEcranAllume(!ecranAllume)}
          style={({ pressed }) => [
            styles.rangee,
            {
              minHeight: 64,
              backgroundColor: p.feuille,
              borderColor: p.engrenage_bord,
              boxShadow: `1px 1.5px 0px ${p.ombre_bouton}`,
              opacity: pressed ? 0.8 : 1,
              borderTopLeftRadius: 25,
              borderTopRightRadius: 21,
              borderBottomRightRadius: 22,
              borderBottomLeftRadius: 26,
            },
          ]}
        >
          <Papier palette={p} />
          <View style={styles.iconeRangee}>
            <IconeTelephone taille={26} couleur={p.recto_accent} />
          </View>
          <View style={styles.textesRangee}>
            <Text style={[styles.titreRangee, { color: p.encre }]}>Garder l’écran allumé</Text>
            <Text style={[styles.sousTitreRangee, { color: p.encre2 }]}>
              Pendant la lecture des énigmes
            </Text>
          </View>
          <Interrupteur
            allume={ecranAllume}
            couleurs={{
              pisteEteinte: p.puce_fond,
              boutonEteint: p.encre2,
              pisteAllumee: p.bouton,
              boutonAllume: p.bouton_texte,
              bord: p.engrenage_bord,
            }}
          />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="À propos"
          accessibilityHint="Version, catalogue, crédits"
          onPress={onAPropos}
          style={({ pressed }) => [
            styles.rangee,
            {
              minHeight: 60,
              backgroundColor: p.feuille,
              borderColor: p.engrenage_bord,
              boxShadow: `1px 1.5px 0px ${p.ombre_bouton}`,
              opacity: pressed ? 0.8 : 1,
              borderTopLeftRadius: 21,
              borderTopRightRadius: 25,
              borderBottomRightRadius: 22,
              borderBottomLeftRadius: 26,
            },
          ]}
        >
          <Papier palette={p} />
          <View style={styles.iconeRangee}>
            <IconeInfo taille={26} couleur={p.recto_accent} />
          </View>
          <View style={styles.textesRangee}>
            <Text style={[styles.titreRangee, { color: p.encre }]}>À propos</Text>
            <Text style={[styles.sousTitreRangee, { color: p.encre2 }]}>
              Version, catalogue, crédits
            </Text>
          </View>
          <IconeChevron taille={22} couleur={p.lien} />
        </Pressable>
      </View>

      {confirmer ? (
        <View
          style={[
            styles.confirmation,
            {
              backgroundColor: p.engrenage_fond,
              borderColor: p.engrenage_bord,
              boxShadow: `1px 1.5px 0px ${p.ombre_bouton}`,
            },
          ]}
        >
          <Text
            ref={texteConfirmation}
            accessible
            accessibilityRole="alert"
            style={[styles.texteConfirmation, { color: p.encre }]}
          >
            Le prénom, l’âge du groupe et les réglages seront effacés de ce téléphone.
          </Text>
          {echecEffacement ? (
            <Text accessibilityRole="alert" style={[styles.texteConfirmation, { color: p.encre }]}>
              L’effacement n’a pas abouti. Réessaie.
            </Text>
          ) : null}
          <View style={styles.actionsConfirmation}>
            <BoutonPrincipal
              palette={p}
              libelle="Tout effacer"
              icone={null}
              onPress={onToutEffacer}
            />
            <BoutonSecondaire
              palette={p}
              libelle="Annuler"
              icone={null}
              onPress={onAnnulerEffacement}
            />
          </View>
        </View>
      ) : (
        <BoutonSecondaire
          palette={p}
          libelle="Effacer mes données"
          icone={<IconeCorbeille taille={18} couleur={p.lien} />}
          onPress={onDemanderEffacement}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  volets: { overflow: 'hidden' },
  // Les volets se posent l'un sur l'autre : la hauteur de la feuille suit celle du volet appelé.
  volet: { position: 'absolute', top: 0, left: 0, right: 0 },
  absent: { display: 'none' },
  contenuVolet: { gap: 14 },
  ligneTitre: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  titre: { fontFamily: POLICES.fraunces700, fontSize: 23, flexShrink: 1 },
  rond: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.4,
    borderRadius: 999,
  },
  groupeChamp: { gap: 8 },
  etiquetteChamp: { fontFamily: POLICES.nunito800, fontSize: 14 },
  champ: {
    height: 52,
    paddingHorizontal: 16,
    borderWidth: 1.4,
    borderRadius: 12,
    fontFamily: POLICES.nunito700,
    fontSize: 17,
  },
  aideChamp: { fontFamily: POLICES.nunito400, fontSize: 13, lineHeight: 18 },
  confirmation: {
    gap: 12,
    padding: 14,
    borderWidth: 1.4,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 18,
    borderBottomRightRadius: 24,
    borderBottomLeftRadius: 20,
  },
  texteConfirmation: { fontFamily: POLICES.nunito600, fontSize: 14, lineHeight: 20 },
  actionsConfirmation: { gap: 4 },
  rangees: { gap: 10 },
  rangee: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingLeft: 12,
    paddingRight: 14,
    borderWidth: 1.4,
    overflow: 'hidden',
  },
  iconeRangee: { width: 62, alignItems: 'center' },
  pastilles: { width: 62, flexDirection: 'row', justifyContent: 'center', paddingLeft: 8 },
  pastille: {
    width: 26,
    height: 26,
    marginLeft: -8,
    borderWidth: 1.4,
    borderRadius: 999,
  },
  textesRangee: { flex: 1, minWidth: 0, gap: 2 },
  titreRangee: { fontFamily: POLICES.nunito800, fontSize: 16 },
  sousTitreRangee: { fontFamily: POLICES.nunito600, fontSize: 13 },
});
