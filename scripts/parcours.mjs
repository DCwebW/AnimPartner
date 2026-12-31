// Parcourt l'application (export Expo Web) sur cinq tailles d'écran et signale ce qui est
// coupé ou hors écran. `--sans-export` réutilise apps/mobile/dist.
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { releverElements } from './parcours-releve.mjs';
import { TAILLES, comparer, decrire, defautsDe } from './parcours-regles.mjs';
import { servir } from './serveur.mjs';

const racine = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CAPTURES = join(racine, 'captures', 'parcours');
const DEFAUTS_CONNUS = join(racine, 'scripts', 'parcours-defauts-connus.json');
const ATTENTE_MS = 10000;
/**
 * Les feuilles posent le focus du lecteur d'écran avec `findNodeHandle`, que react-native-web
 * refuse. L'erreur est propre au web et ne change rien à l'écran.
 */
const ERREUR_WEB_CONNUE = 'findNodeHandle is not supported on web';

const bouton = (page, nom) => page.getByRole('button', { name: nom, exact: true }).last();
const radio = (page, nom) => page.getByRole('radio', { name: nom }).last();
const titre = (page, nom) => page.getByRole('heading', { name: nom, exact: true }).last();

/** Les écrans visités, dans l'ordre. `aller` y mène, `attendu` dit qu'on y est. */
const ETAPES = [
  {
    nom: 'prenom',
    aller: ({ page, base }) => page.goto(base),
    attendu: (page) => titre(page, 'Bienvenue !'),
  },
  {
    nom: 'accueil',
    aller: async ({ page, toucher }) => {
      await page.getByRole('textbox', { name: 'Ton prénom' }).fill('Camille');
      await toucher(bouton(page, 'C’est parti'));
    },
    attendu: (page) => titre(page, 'Bonjour, Camille'),
  },
  {
    nom: 'enigme',
    aller: ({ page, toucher }) => toucher(bouton(page, 'Énigmes, devine qui je suis')),
    attendu: (page) => bouton(page, 'Voir la réponse'),
  },
  {
    nom: 'reponse',
    aller: ({ page, toucher }) => toucher(bouton(page, 'Voir la réponse')),
    attendu: (page) => bouton(page, "Revoir l'énigme"),
  },
  {
    nom: 'autre-enigme',
    aller: ({ page, toucher }) => toucher(bouton(page, 'Une autre énigme')),
    attendu: (page) => bouton(page, 'Voir la réponse'),
  },
  {
    nom: 'filtre-age',
    aller: async ({ page, toucher }) => {
      await toucher(bouton(page, /^Filtrer par âge/));
      await toucher(radio(page, /^7 ans/));
    },
    attendu: (page) => titre(page, 'Âge du plus jeune'),
  },
  {
    nom: 'parametres',
    aller: async ({ page, toucher }) => {
      await toucher(bouton(page, /^Voir /));
      await page.getByRole('dialog').waitFor({ state: 'detached', timeout: ATTENTE_MS });
      await toucher(bouton(page, 'Paramètres'));
    },
    attendu: (page) => titre(page, 'Paramètres'),
  },
  {
    nom: 'theme',
    aller: ({ page, toucher }) => toucher(bouton(page, /^Changer de thème/)),
    attendu: (page) => titre(page, 'Thème'),
  },
  {
    nom: 'parametres-apres-theme',
    aller: async ({ page, toucher }) => {
      await toucher(radio(page, 'Nuit'));
      await toucher(bouton(page, 'Appliquer'));
    },
    attendu: (page) => bouton(page, /^Changer de thème. Actuel : Nuit/),
  },
  {
    nom: 'a-propos',
    aller: ({ page, toucher }) => toucher(bouton(page, 'À propos')),
    attendu: (page) => titre(page, 'À propos'),
  },
  {
    nom: 'confirmation-effacer',
    aller: async ({ page, toucher }) => {
      await toucher(bouton(page, 'Retour aux paramètres'));
      await toucher(bouton(page, 'Effacer mes données'));
    },
    attendu: (page) => bouton(page, 'Tout effacer'),
  },
  {
    nom: 'enigme-apres-effacement',
    aller: async ({ page, toucher }) => {
      await toucher(bouton(page, 'Tout effacer'));
      await page.getByRole('dialog').waitFor({ state: 'detached', timeout: ATTENTE_MS });
    },
    attendu: (page) => titre(page, 'Bonjour'),
  },
  {
    nom: 'enigme-longue',
    aller: ({ page, base }) => page.goto(`${base}dev/enigme-longue`),
    attendu: (page) => bouton(page, 'Voir la réponse'),
  },
];

/**
 * Même départ à chaque passage : un mercredi de septembre à 10 h (la date la plus longue à
 * écrire) et toujours le même tirage. Le temps continue de s'écouler, pour les animations.
 */
function figerDepart(depart) {
  const DateReelle = Date;
  const ecart = depart - DateReelle.now();
  globalThis.Date = class extends DateReelle {
    constructor(...args) {
      if (args.length === 0) super(DateReelle.now() + ecart);
      else super(...args);
    }
    static now() {
      return DateReelle.now() + ecart;
    }
  };
  let graine = 1;
  Math.random = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
}
const DEPART = Date.parse('2026-09-23T10:00:00+02:00');

/** Attend que plus rien ne bouge : deux relevés identiques de suite. */
async function releverStable(page) {
  const fin = Date.now() + ATTENTE_MS;
  let precedent = '';
  while (Date.now() < fin) {
    const releve = await page.evaluate(releverElements);
    const texte = JSON.stringify(releve);
    if (texte === precedent) return releve;
    precedent = texte;
    await page.waitForTimeout(150);
  }
  throw new Error(`l'écran bouge encore après ${ATTENTE_MS / 1000} s`);
}

/** Touche un bouton comme un doigt ; s'il est coupé, déjà signalé, l'active quand même. */
async function toucher(cible) {
  await cible.waitFor({ state: 'visible', timeout: ATTENTE_MS });
  // Playwright ferait défiler même un cadre qui ne défile pas pour l'utilisateur.
  const page = cible.page();
  const defauts = defautsDe(await releverStable(page));
  const nom = await cible.evaluate((el) => el.getAttribute('aria-label') ?? el.textContent.trim());
  if (defauts.some((d) => d.element === nom)) await cible.dispatchEvent('click');
  else await cible.click({ timeout: ATTENTE_MS });
}

async function parcourir(navigateur, taille, base) {
  const contexte = await navigateur.newContext({
    viewport: { width: taille.largeur, height: taille.hauteur },
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    reducedMotion: 'reduce',
  });
  await contexte.addInitScript(figerDepart, DEPART);
  const page = await contexte.newPage();
  const defauts = [];
  const pannes = [];
  const visites = [];
  let etape = ETAPES[0].nom;
  page.on('pageerror', (e) => {
    if (!e.message.startsWith(ERREUR_WEB_CONNUE)) {
      pannes.push({ taille: taille.nom, etape, message: e.message });
    }
  });
  mkdirSync(join(CAPTURES, taille.nom), { recursive: true });
  const capturer = (i) =>
    page.screenshot({
      path: join(CAPTURES, taille.nom, `${String(i + 1).padStart(2, '0')}-${etape}.png`),
    });
  for (const [i, { nom, aller, attendu }] of ETAPES.entries()) {
    etape = nom;
    try {
      await aller({ page, base, toucher });
      await attendu(page).waitFor({ state: 'visible', timeout: ATTENTE_MS });
      const releve = await releverStable(page);
      await capturer(i);
      visites.push({ taille: taille.nom, etape });
      defauts.push(...defautsDe(releve).map((d) => ({ taille: taille.nom, etape, ...d })));
    } catch (e) {
      // La suite dépend de cette étape : on arrête cette taille.
      pannes.push({ taille: taille.nom, etape, message: e.message.split('\n')[0] });
      await capturer(i).catch(() => {});
      break;
    }
  }
  await contexte.close();
  return { defauts, pannes, visites };
}

function rapport({ nouveaux, connus, corriges }, pannes) {
  const lignes = ['## Parcours sur cinq tailles d’écran', ''];
  const section = (nom, liste, texte) => {
    if (liste.length === 0) return;
    lignes.push(`### ${nom} (${liste.length})`, '');
    for (const d of liste) lignes.push(`- ${d.taille}, ${d.etape} — ${texte(d)}`);
    lignes.push('');
  };
  section('Pannes', pannes, (d) => d.message);
  section('Nouveaux défauts', nouveaux, decrire);
  section(
    'Défauts corrigés, à retirer de scripts/parcours-defauts-connus.json',
    corriges,
    (d) => `« ${d.element} »`,
  );
  section('Défauts connus, à corriger', connus, decrire);
  if (nouveaux.length + connus.length + corriges.length + pannes.length === 0) {
    lignes.push('Rien de coupé, rien hors écran.', '');
  }
  return lignes.join('\n');
}

async function main() {
  const args = process.argv.slice(2);
  if (args.some((a) => a !== '--sans-export')) {
    throw new Error('Usage : npm run parcours [-- --sans-export]');
  }
  if (args.length === 0) {
    execFileSync('npm', ['run', 'web:export'], { cwd: racine, stdio: 'inherit' });
  }
  const listeConnue = JSON.parse(readFileSync(DEFAUTS_CONNUS, 'utf8'));
  rmSync(CAPTURES, { recursive: true, force: true });

  const serveur = servir(join(racine, 'apps', 'mobile', 'dist'), 'index.html');
  await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${serveur.address().port}/`;
  let resultats;
  try {
    const navigateur = await chromium.launch();
    try {
      resultats = await Promise.all(TAILLES.map((t) => parcourir(navigateur, t, base)));
    } finally {
      await navigateur.close();
    }
  } finally {
    serveur.close();
  }

  const pannes = resultats.flatMap((r) => r.pannes);
  const bilan = comparer(
    resultats.flatMap((r) => r.defauts),
    listeConnue,
    resultats.flatMap((r) => r.visites),
  );
  const texte = rapport(bilan, pannes);
  console.log(texte);
  console.log('Captures : captures/parcours/');
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, texte);
  if (pannes.length + bilan.nouveaux.length + bilan.corriges.length > 0) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
