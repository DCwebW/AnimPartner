// Serveur de fichiers local, commun à la capture et au parcours.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, sep } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
};

/** Sert `dossier` ; `repli` est la page rendue pour les routes de l'application. */
export function servir(dossier, repli) {
  return createServer((req, res) => {
    let chemin;
    try {
      chemin = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    let fichier = join(dossier, chemin);
    if (!fichier.startsWith(dossier + sep)) fichier = '';
    const absent = !fichier || !existsSync(fichier) || statSync(fichier).isDirectory();
    // Repli SPA : seulement pour les routes (chemins sans extension).
    if (absent) fichier = repli && !extname(chemin) ? join(dossier, repli) : '';
    if (!fichier || !existsSync(fichier)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[extname(fichier)] ?? 'application/octet-stream' });
    res.end(readFileSync(fichier));
  });
}
