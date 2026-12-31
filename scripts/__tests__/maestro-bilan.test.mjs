import assert from 'node:assert/strict';
import { test } from 'node:test';

import { bilan, lireRapport } from '../maestro-bilan.mjs';

const RAPPORT = `<?xml version='1.0' encoding='UTF-8'?>
<testsuites><testsuite name="Test Suite" tests="2" failures="1">
<testcase id="Énigmes" name="Énigmes" classname="Énigmes" time="61.4" status="SUCCESS"/>
<testcase id="À propos" name="À propos" time="12" status="ERROR">
<failure>Element not found: &quot;Tes
réglages|.*&quot;</failure></testcase>
</testsuite></testsuites>`;

test('lit les parcours réussis et échoués', () => {
  assert.deepEqual(lireRapport(RAPPORT), [
    { nom: 'Énigmes', secondes: 61, reussi: true, raison: '' },
    {
      nom: 'À propos',
      secondes: 12,
      reussi: false,
      raison: 'Element not found: "Tes réglages .*"',
    },
  ]);
});

test('écrit une ligne par parcours', () => {
  const texte = bilan(lireRapport(RAPPORT));
  assert.match(texte, /1 sur 2 réussis/);
  assert.match(texte, /\| Énigmes \| ✅ Réussi \| 61 s \|/);
  assert.match(texte, /\| À propos \| ❌ Element not found: "Tes réglages \.\*" \| 12 s \|/);
});

test('sans parcours joué, le dit au lieu d’annoncer un succès', () => {
  assert.match(bilan([]), /Aucun parcours joué/);
});
