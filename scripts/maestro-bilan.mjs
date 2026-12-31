// Écrit en Markdown le bilan des parcours Maestro, à partir de leur rapport JUnit.
// Usage : node scripts/maestro-bilan.mjs <rapport.xml>
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

function decoder(texte) {
  return texte.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (tout, dec, hex, nom) => {
    if (dec) return String.fromCodePoint(Number(dec));
    if (hex) return String.fromCodePoint(parseInt(hex, 16));
    return ENTITES[nom] ?? tout;
  });
}

/** Une cellule de tableau : sur une ligne, sans caractère qui casserait la mise en forme. */
function cellule(texte) {
  return decoder(texte)
    .replace(/\s+/g, ' ')
    .replace(/[|`<>]/g, ' ')
    .trim();
}

export function lireRapport(xml) {
  return [...xml.matchAll(/<testcase\b([^>]*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g)].map(
    ([, attributs, corps = '']) => {
      const attribut = (nom) => attributs.match(new RegExp(`\\b${nom}="([^"]*)"`))?.[1] ?? '';
      const echec = corps.match(
        /<(?:failure|error)\b[^>]*?(?:\/>|>([\s\S]*?)<\/(?:failure|error)>)/,
      );
      return {
        nom: cellule(attribut('name')),
        secondes: Math.round(Number(attribut('time')) || 0),
        reussi: !echec,
        raison: cellule(echec?.[1] ?? ''),
      };
    },
  );
}

export function bilan(parcours) {
  const titre = '### Parcours Android\n\n';
  if (parcours.length === 0) return `${titre}Aucun parcours joué : voir le journal du job.\n`;
  const reussis = parcours.filter((p) => p.reussi).length;
  const lignes = parcours.map(
    (p) =>
      `| ${p.nom} | ${p.reussi ? '✅ Réussi' : `❌ ${p.raison || 'Échoué'}`} | ${p.secondes} s |`,
  );
  return (
    `${titre}${reussis} sur ${parcours.length} réussis. ` +
    'Captures et journal dans l’artefact `parcours-android`.\n\n' +
    `| Parcours | Résultat | Durée |\n| --- | --- | --- |\n${lignes.join('\n')}\n`
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const fichier = process.argv[2];
  console.log(bilan(existsSync(fichier) ? lireRapport(readFileSync(fichier, 'utf8')) : []));
}
