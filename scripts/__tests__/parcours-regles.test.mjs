import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TAILLES, comparer, coupe, decrire, defautsDe } from '../parcours-regles.mjs';

const boite = (haut, bas, gauche = 0, droite = 100) => ({ haut, bas, gauche, droite });
const cadre = (haut, bas, options = {}) => ({
  ...boite(haut, bas, 0, 320),
  defileX: false,
  defileY: false,
  ...options,
});
const ECRAN = cadre(0, 568);

test('cinq tailles distinctes, dont 320 × 568 et celle des maquettes', () => {
  const noms = TAILLES.map((t) => `${t.largeur}x${t.hauteur}`);
  assert.equal(new Set(noms).size, 5);
  assert.deepEqual(
    noms,
    TAILLES.map((t) => t.nom),
  );
  assert.ok(noms.includes('320x568') && noms.includes('390x844'));
});

test('un élément entier, ou qui dépasse de 2 px, ne se signale pas', () => {
  assert.equal(coupe(boite(10, 60), [ECRAN]), null);
  assert.equal(coupe(boite(500, 570), [ECRAN]), null);
});

test('coupé en bas, en haut et sur les côtés', () => {
  assert.equal(coupe(boite(500, 586), [ECRAN]).bas, 18);
  assert.equal(coupe(boite(-11, 35), [ECRAN]).haut, 11);
  assert.equal(coupe(boite(10, 60, -20, 100), [ECRAN]).gauche, 20);
  assert.equal(coupe(boite(10, 60, 0, 350), [ECRAN]).droite, 30);
});

test('hors écran quand rien ne reste visible', () => {
  assert.equal(coupe(boite(-60, -10), [ECRAN]).horsEcran, true);
  assert.equal(coupe(boite(-11, 35), [ECRAN]).horsEcran, false);
});

test('un cadre intérieur coupe aussi, même au milieu de l’écran', () => {
  assert.equal(coupe(boite(100, 150), [cadre(0, 130), ECRAN]).bas, 20);
});

test('ce qui défile s’atteint, si le cadre qui défile est lui-même visible', () => {
  const defile = { defileY: true };
  assert.equal(coupe(boite(900, 950), [cadre(100, 400, defile), ECRAN]), null);
  assert.equal(coupe(boite(900, 950), [cadre(100, 600, defile), ECRAN]).bas, 32);
  // Défiler vers le bas ne rattrape pas une coupe sur le côté.
  assert.equal(coupe(boite(900, 950, 0, 350), [cadre(100, 400, defile), ECRAN]).droite, 30);
});

test('le texte d’un bouton coupé n’est pas signalé en plus du bouton', () => {
  const element = (id, dans, nom, b) => ({ id, dans, nom, boite: b, cadres: [ECRAN] });
  const defauts = defautsDe([
    element(0, null, 'En vrac', boite(500, 600)),
    element(1, 0, 'Sous-titre', boite(560, 590)),
    element(2, null, 'Bouton entier', boite(10, 60)),
    { ...element(3, 2, 'Texte débordant', boite(20, 90)), cadres: [cadre(10, 60), ECRAN] },
  ]);
  assert.deepEqual(
    defauts.map((d) => d.element),
    ['En vrac', 'Texte débordant'],
  );
});

const trouve = (taille, element, bas = 18) => ({
  taille,
  etape: 'accueil',
  element,
  manque: { haut: 0, bas, gauche: 0, droite: 0, horsEcran: false },
});
const connu = (taille, element, px = 18) => ({ taille, etape: 'accueil', element, px });
const VISITES = [
  { taille: '320x568', etape: 'accueil' },
  { taille: '360x640', etape: 'accueil' },
];

test('comparaison : nouveau, connu, corrigé', () => {
  const [a, b] = [trouve('320x568', 'A'), trouve('360x640', 'A')];
  const bilan = comparer([a, b], [connu('320x568', 'A'), connu('320x568', 'B')], VISITES);
  assert.deepEqual(bilan.connus, [a]);
  assert.deepEqual(bilan.nouveaux, [b]);
  assert.deepEqual(bilan.corriges, [connu('320x568', 'B')]);
});

test('un défaut connu qui s’aggrave redevient nouveau, sans passer pour corrigé', () => {
  const liste = [connu('320x568', 'A', 18)];
  assert.equal(comparer([trouve('320x568', 'A', 24)], liste, VISITES).connus.length, 1);
  const bilan = comparer([trouve('320x568', 'A', 60)], liste, VISITES);
  assert.equal(bilan.nouveaux.length, 1);
  assert.equal(bilan.corriges.length, 0);
});

test('une ligne ne couvre qu’un seul des éléments de même nom', () => {
  const bilan = comparer(
    [trouve('320x568', 'A'), trouve('320x568', 'A')],
    [connu('320x568', 'A')],
    VISITES,
  );
  assert.equal(bilan.connus.length, 1);
  assert.equal(bilan.nouveaux.length, 1);
});

test('une étape jamais atteinte ne fait pas passer ses défauts pour corrigés', () => {
  const bilan = comparer([], [connu('320x568', 'A')], [{ taille: '320x568', etape: 'prenom' }]);
  assert.deepEqual(bilan.corriges, []);
});

test('description lisible', () => {
  const manque = { haut: 0, bas: 18, gauche: 1, droite: 0, horsEcran: false };
  assert.equal(decrire({ element: 'X', manque }), '« X » : coupé de 18 px en bas');
  assert.equal(
    decrire({ element: 'X', manque: { ...manque, horsEcran: true } }),
    '« X » : hors écran',
  );
});
