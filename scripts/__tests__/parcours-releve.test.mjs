import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { releverElements } from '../parcours-releve.mjs';
import { defautsDe } from '../parcours-regles.mjs';

let navigateur;
before(async () => {
  try {
    const { chromium } = await import('playwright');
    navigateur = await chromium.launch();
  } catch {}
});
after(() => navigateur?.close());

async function releve(t, html) {
  if (!navigateur) {
    t.skip('Chromium absent (npx playwright install chromium)');
    return null;
  }
  const page = await navigateur.newPage({ viewport: { width: 320, height: 568 } });
  await page.setContent(`<body style="margin:0;overflow:hidden">${html}</body>`);
  const elements = await page.evaluate(releverElements);
  await page.close();
  return { noms: elements.map((e) => e.nom), defauts: defautsDe(elements).map((d) => d.element) };
}

const A = (haut, reste) => `<div style="position:absolute;top:${haut}px;${reste}`;

test('bouton coupé, texte hors écran, liste qui défile', async (t) => {
  const r = await releve(
    t,
    `${A(500, 'height:120px" role="button">Coupé</div>')}
     ${A(-80, '">Au-dessus</div>')}
     ${A(100, 'height:50px;overflow:auto"><p>Début</p><p style="margin-top:300px">Fin</p></div>')}`,
  );
  if (r) assert.deepEqual(r.defauts, ['Coupé', 'Au-dessus']);
});

test('ce qui est caché ne compte pas', async (t) => {
  const r = await releve(
    t,
    `<p style="display:none">a</p><p style="visibility:hidden">b</p>
     <div style="opacity:0"><p>c</p></div><p aria-hidden="true">d</p><p>vu</p>`,
  );
  if (r) assert.deepEqual(r.noms, ['vu']);
});

test('une feuille ouverte masque l’écran du dessous', async (t) => {
  const r = await releve(
    t,
    '<button>Dessous</button><div aria-modal="true" role="dialog"><button>Dessus</button></div>',
  );
  if (r) assert.deepEqual(r.noms, ['Dessus']);
});

test('un champ se distingue du texte qui le nomme', async (t) => {
  const r = await releve(t, '<span>Prénom</span><input aria-label="Prénom">');
  if (r) assert.deepEqual(r.noms, ['Prénom', 'Prénom (champ)']);
});
