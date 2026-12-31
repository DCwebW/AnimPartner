/**
 * Exécutée dans la page : la position de chaque texte et de chaque élément interactif
 * affichés, avec les cadres qui peuvent les couper. Une feuille ouverte masque le reste.
 * Playwright n'envoie que cette fonction : elle ne doit rien utiliser de l'extérieur.
 */
export function releverElements() {
  const INTERACTIF = 'button, a[href], input, [role="button"], [role="radio"], [role="switch"]';
  const arrondi = (v) => Math.round(v * 10) / 10;
  const boiteDe = (r) => ({
    haut: arrondi(r.top),
    bas: arrondi(r.bottom),
    gauche: arrondi(r.left),
    droite: arrondi(r.right),
  });

  const cadresDe = (depart) => {
    const cadres = [];
    for (let el = depart; el && el !== document.documentElement; el = el.parentElement) {
      const style = getComputedStyle(el);
      if (style.overflowX !== 'visible' || style.overflowY !== 'visible') {
        const defile = (valeur) => valeur === 'auto' || valeur === 'scroll';
        cadres.push({
          ...boiteDe(el.getBoundingClientRect()),
          defileX: defile(style.overflowX) && el.scrollWidth > el.clientWidth,
          defileY: defile(style.overflowY) && el.scrollHeight > el.clientHeight,
        });
      }
      if (style.position === 'fixed') break;
    }
    cadres.push({
      haut: 0,
      bas: innerHeight,
      gauche: 0,
      droite: innerWidth,
      defileX: false,
      defileY: false,
    });
    return cadres;
  };

  const opaciteDe = (depart) => {
    let opacite = 1;
    for (let el = depart; el; el = el.parentElement) opacite *= +getComputedStyle(el).opacity;
    return arrondi(opacite);
  };

  const racine = [...document.querySelectorAll('[aria-modal="true"]')].at(-1) ?? document.body;
  const elements = [];
  const ids = new Map();
  for (const el of racine.querySelectorAll('*')) {
    if (el.closest('svg, script, style, noscript, [aria-hidden="true"]')) continue;
    if (!el.checkVisibility({ visibilityProperty: true })) continue;
    const interactif = el.matches(INTERACTIF);
    const textes = [...el.childNodes].filter((n) => n.nodeType === 3 && n.data.trim() !== '');
    if (!interactif && textes.length === 0) continue;
    const opacite = opaciteDe(el);
    if (opacite === 0) continue;

    let boite;
    if (interactif) {
      boite = el.getBoundingClientRect();
    } else {
      const plage = document.createRange();
      plage.setStartBefore(textes[0]);
      plage.setEndAfter(textes.at(-1));
      boite = plage.getBoundingClientRect();
    }
    if (boite.width === 0 || boite.height === 0) continue;
    const id = elements.length;
    ids.set(el, id);
    const parent = el.parentElement?.closest(INTERACTIF);
    const nom = (el.getAttribute('aria-label') ?? el.textContent).trim();
    elements.push({
      id,
      dans: ids.get(parent) ?? null,
      // Un champ porte souvent le même nom que le texte posé au-dessus de lui.
      nom: el.matches('input') ? `${nom} (champ)` : nom,
      opacite,
      boite: boiteDe(boite),
      // Le cadre d'un bouton ne coupe pas le bouton lui-même, mais il coupe son texte.
      cadres: cadresDe(interactif ? el.parentElement : el),
    });
  }
  return elements;
}
