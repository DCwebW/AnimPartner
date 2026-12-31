// Règles du parcours : tailles d'écran, calcul de ce qui est coupé, défauts connus.
// Logique pure, testée à part ; le navigateur est piloté par `parcours.mjs`.

/** Les cinq écrans du parcours, en pixels CSS. L'application est en portrait seulement. */
export const TAILLES = [
  { nom: '320x568', largeur: 320, hauteur: 568, appareil: 'le plus petit : iPhone SE 1' },
  { nom: '360x640', largeur: 360, hauteur: 640, appareil: 'petit Android' },
  { nom: '390x844', largeur: 390, hauteur: 844, appareil: 'la taille des maquettes' },
  { nom: '412x915', largeur: 412, hauteur: 915, appareil: 'grand Android' },
  { nom: '768x1024', largeur: 768, hauteur: 1024, appareil: 'tablette' },
];

/** En dessous, un écart vient des arrondis ou de la légère inclinaison des boutons. */
export const TOLERANCE_PX = 2;

const AXES = [
  { defile: 'defileY', debut: 'haut', fin: 'bas' },
  { defile: 'defileX', debut: 'gauche', fin: 'droite' },
];

/**
 * Ce qui manque d'un élément de chaque côté, en pixels, ou `null` s'il se voit en entier.
 * `cadres` va du plus proche au plus lointain : chacun coupe ce qui le dépasse, sauf dans
 * le sens où il défile. Ce qui défile s'atteint : c'est alors le cadre qui doit se voir.
 */
export function coupe(boite, cadres) {
  const manque = { haut: 0, bas: 0, gauche: 0, droite: 0 };
  let horsEcran = false;
  for (const { defile, debut, fin } of AXES) {
    let [a, b] = [boite[debut], boite[fin]];
    for (const cadre of cadres) {
      if (cadre[defile]) {
        [a, b] = [cadre[debut], cadre[fin]];
        continue;
      }
      manque[debut] = Math.max(manque[debut], cadre[debut] - a);
      manque[fin] = Math.max(manque[fin], b - cadre[fin]);
      if (b <= cadre[debut] || a >= cadre[fin]) horsEcran = true;
    }
  }
  if (Object.values(manque).every((px) => px <= TOLERANCE_PX)) return null;
  for (const cote of Object.keys(manque)) manque[cote] = Math.round(manque[cote]);
  return { ...manque, horsEcran };
}

/** Les défauts d'un écran. Le texte d'un bouton déjà signalé n'est pas répété. */
export function defautsDe(elements) {
  const defauts = [];
  const signales = new Set();
  for (const { id, dans, nom, boite, cadres } of elements) {
    if (dans !== null && signales.has(dans)) continue;
    const manque = coupe(boite, cadres);
    if (!manque) continue;
    signales.add(id);
    defauts.push({ element: nom, manque });
  }
  return defauts;
}

/** Un défaut connu peut varier de quelques pixels d'une machine à l'autre, pas davantage. */
export const MARGE_CONNU_PX = 10;

const cle = (d) => JSON.stringify([d.taille, d.etape, d.element]);
const ampleur = ({ manque }) => Math.max(manque.haut, manque.bas, manque.gauche, manque.droite);

/**
 * Sépare les défauts trouvés de la liste des défauts connus. Une ligne de la liste couvre un
 * seul défaut, jusqu'à l'ampleur `px` qu'elle porte : s'il s'aggrave, il redevient nouveau.
 * `corriges` : les lignes qui ne correspondent plus à rien, à retirer pour que le défaut ne
 * puisse pas revenir. `visites` : les { taille, etape } relevés ; on ne dit rien des autres.
 */
export function comparer(trouves, liste, visites) {
  const restants = [...liste];
  const nouveaux = [];
  const connus = [];
  for (const d of trouves) {
    const i = restants.findIndex((c) => cle(c) === cle(d) && ampleur(d) <= c.px + MARGE_CONNU_PX);
    if (i === -1) nouveaux.push(d);
    else {
      restants.splice(i, 1);
      connus.push(d);
    }
  }
  const corriges = restants.filter(
    (c) =>
      visites.some((v) => v.taille === c.taille && v.etape === c.etape) &&
      !nouveaux.some((d) => cle(d) === cle(c)),
  );
  return { nouveaux, connus, corriges };
}

/** « En vrac : coupé de 84 px en bas ». */
export function decrire({ element, manque }) {
  if (manque.horsEcran) return `« ${element} » : hors écran`;
  const cotes = [
    ['haut', 'en haut'],
    ['bas', 'en bas'],
    ['gauche', 'à gauche'],
    ['droite', 'à droite'],
  ]
    .filter(([cote]) => manque[cote] > TOLERANCE_PX)
    .map(([cote, libelle]) => `${manque[cote]} px ${libelle}`);
  return `« ${element} » : coupé de ${cotes.join(', ')}`;
}
