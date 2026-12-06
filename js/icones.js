/* =========================================================
   icones.js
   Toutes les icônes de l'application, dessinées en SVG inline.
   Elles utilisent "currentColor" : leur couleur suit celle du texte.
   ========================================================= */

// Tracés des icônes (viewBox 0 0 24 24, trait arrondi)
const TRACES = {
  oeil: '<path d="M2.5 12c2.3-4.2 5.6-6.4 9.5-6.4s7.2 2.2 9.5 6.4c-2.3 4.2-5.6 6.4-9.5 6.4S4.8 16.2 2.5 12Z"/><circle cx="12" cy="12" r="3.2"/><circle cx="13.1" cy="10.9" r=".9" fill="currentColor" stroke="none"/>',
  loupe: '<circle cx="10.5" cy="10.5" r="6.2"/><path d="m15.2 15.2 5.3 5.3"/><path d="M8 8.6c.7-.9 1.6-1.3 2.6-1.3"/>',
  boucle: '<path d="M4.5 11.5a7.5 7.5 0 0 1 13-4.6l1.6 1.7"/><path d="M19.4 4.5v4.3h-4.3"/><path d="M19.5 12.5a7.5 7.5 0 0 1-13 4.6l-1.6-1.7"/><path d="M4.6 19.5v-4.3h4.3"/>',
  eclair: '<path d="M13.2 2.8 5.6 13.1h5.6l-1.1 8.1 7.9-10.6h-5.7l.9-7.8Z"/>',
  livre: '<path d="M12 6.4c-2-1.5-4.6-2-8-1.8v13.2c3.4-.2 6 .3 8 1.8 2-1.5 4.6-2 8-1.8V4.6c-3.4-.2-6 .3-8 1.8Z"/><path d="M12 6.4v13.2"/><path d="M6.5 9c1.2 0 2.3.2 3.2.6M6.5 12.2c1.2 0 2.3.2 3.2.6"/>',
  pousse: '<path d="M12 21v-8.5"/><path d="M12 13c0-4-2.6-6.6-7.2-6.6 0 4 2.7 6.6 7.2 6.6Z"/><path d="M12 11.2c.2-3.6 2.6-6 6.8-6.1-.1 3.7-2.6 6-6.8 6.1Z"/><path d="M7.5 21h9"/>',
  fleur: '<circle cx="12" cy="9" r="2.3"/><path d="M12 6.7c-1-2.6.2-4.2 0-4.2s1 1.6 0 4.2"/><path d="M9.8 8.3C7.3 7.4 6 8.6 6.3 9.4c.3.8 2 1 3.6.3"/><path d="M14.2 8.3c2.5-.9 3.8.3 3.5 1.1-.3.8-2 1-3.6.3"/><path d="M10.4 10.8c-1.6 2.1-1.1 3.8-.3 4 .8.2 2-1.1 1.9-3"/><path d="M13.6 10.8c1.6 2.1 1.1 3.8.3 4-.8.2-2-1.1-1.9-3"/><path d="M12 13.5V22"/><path d="M12 18.5c1.6-1.8 3.4-2.2 5-1.8-1 1.8-3 2.4-5 1.8Z"/>',
  etoile: '<path d="m12 3.2 2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.6l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8L12 3.2Z"/>',
  coeur: '<path d="M12 20.2S3.6 15.4 3.6 9.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 8.4 1.8c0 6.2-8.4 11-8.4 11Z" fill="currentColor"/><path d="M7.4 8.2c-.9.3-1.4 1-1.5 1.9" stroke="#F4F3EE" stroke-opacity=".7"/>',
  'coeur-vide': '<path d="M12 20.2S3.6 15.4 3.6 9.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 8.4 1.8c0 6.2-8.4 11-8.4 11Z" stroke-dasharray="2.2 2.2"/>',
  fermer: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
  fleche: '<path d="M4.5 12h14.5"/><path d="m13.5 6.5 5.5 5.5-5.5 5.5"/>',
  retour: '<path d="M19.5 12H5"/><path d="m10.5 6.5-5.5 5.5 5.5 5.5"/>',
  valide: '<circle cx="12" cy="12" r="9"/><path d="m7.8 12.4 2.8 2.8 5.6-6"/>',
  invalide: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  maison: '<path d="M3.8 11.2 12 4.2l8.2 7"/><path d="M6 9.6V20h12V9.6"/><path d="M10 20v-5.2h4V20"/>',
  cadenas: '<rect x="5.2" y="10.5" width="13.6" height="9.8" rx="2.2"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5"/><path d="M12 14.2v2.4"/>',
  corbeille: '<path d="M4.5 6.8h15"/><path d="M9.5 6.8V4.6h5v2.2"/><path d="M6.4 6.8 7.3 20h9.4l.9-13.2"/><path d="M10.2 10.4v6M13.8 10.4v6"/>',
  appareil: '<path d="M4 8.2h3.2l1.6-2.4h6.4l1.6 2.4H20v11H4Z"/><circle cx="12" cy="13.4" r="3.4"/>',
  trophee: '<path d="M7.5 4.5h9v4.8a4.5 4.5 0 0 1-9 0Z"/><path d="M7.5 6.3H4.6c0 2.6 1.3 4 3.3 4.2M16.5 6.3h2.9c0 2.6-1.3 4-3.3 4.2"/><path d="M12 13.8v3.4"/><path d="M8.5 20h7l-.8-2.8H9.3Z"/>',
  globe: '<circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8"/><path d="M12 3.4c2.4 2.4 3.6 5.3 3.6 8.6s-1.2 6.2-3.6 8.6c-2.4-2.4-3.6-5.3-3.6-8.6s1.2-6.2 3.6-8.6Z"/>',
  soleil: '<circle cx="12" cy="12" r="3.8"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.4 0 1.9-1 1.4-2.1-.6-1.3.2-2.6 1.7-2.6h2.1a3.3 3.3 0 0 0 3.3-3.3C20.5 7.3 16.7 3.5 12 3.5Z"/><circle cx="8" cy="11" r="1.1" fill="currentColor"/><circle cx="10.6" cy="7.6" r="1.1" fill="currentColor"/><circle cx="14.8" cy="7.8" r="1.1" fill="currentColor"/>',
  feuille: '<path d="M5 19c0-8.5 5.3-13.6 14-14 .2 8.8-4.9 14-14 14Z"/><path d="M5 19c3.4-4.2 6.7-7.2 10-9.4"/>',
  ampoule: '<path d="M9 17.2h6M9.8 20.2h4.4"/><path d="M8.7 14.6a6 6 0 1 1 6.6 0c-.6.5-.9 1.1-.9 1.8H9.6c0-.7-.3-1.3-.9-1.8Z"/>',
  niveau: '<path d="M4 20h16"/><path d="M6.5 20v-5M11.5 20v-9M16.5 20V6"/><path d="m14.6 7.8 1.9-1.9 1.9 1.9"/>',
  attention: '<path d="M12 3.8 21 19.5H3Z"/><path d="M12 10v4.4"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/>'
};

/**
 * Renvoie le code SVG d'une icône.
 * @param {string} nom    clé dans TRACES (ou "rafflesia" pour l'emblème)
 * @param {string} classe classe CSS facultative
 */
export function icone(nom, classe = 'icone') {
  if (nom === 'rafflesia') return emblemeRafflesia(classe);
  const trace = TRACES[nom];
  if (!trace) return '';
  return `<svg class="${classe}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${trace}</svg>`;
}

/**
 * Emblème de l'application : une Rafflesia stylisée à cinq pétales tachetés.
 */
function emblemeRafflesia(classe) {
  let petales = '';
  for (let i = 0; i < 5; i++) {
    const angle = i * 72;
    petales += `<g transform="rotate(${angle} 50 50)">
      <path d="M50 46 C34 40 30 14 50 8 C70 14 66 40 50 46 Z" fill="#C85555" stroke="#8E3535" stroke-width="1.6"/>
      <circle cx="44" cy="24" r="2.6" fill="#F4F3EE"/><circle cx="55" cy="20" r="2.1" fill="#F4F3EE"/>
      <circle cx="51" cy="31" r="2.4" fill="#F4F3EE"/><circle cx="45" cy="35" r="1.6" fill="#F4F3EE"/>
    </g>`;
  }
  return `<svg class="${classe}" viewBox="0 0 100 100" aria-hidden="true">
    ${petales}
    <circle cx="50" cy="50" r="15" fill="#8E3535"/>
    <circle cx="50" cy="50" r="10.5" fill="#EAA624"/>
    <circle cx="50" cy="50" r="6" fill="#767B39"/>
    <g fill="#F4F3EE"><circle cx="47" cy="48" r="1.2"/><circle cx="53" cy="49" r="1.2"/><circle cx="50" cy="53" r="1.2"/></g>
  </svg>`;
}

/**
 * Remplace chaque élément portant data-icone="nom" par l'icône correspondante.
 * Appelée au démarrage puis après chaque rendu dynamique.
 */
export function hydraterIcones(racine = document) {
  racine.querySelectorAll('[data-icone]').forEach((el) => {
    if (el.dataset.iconeOk) return; // déjà traité
    el.insertAdjacentHTML('afterbegin', icone(el.dataset.icone));
    el.dataset.iconeOk = '1';
  });
}

/* ---------------------------------------------------------
   Illustration de remplacement quand une photo est absente.
   Une fleur dessinée aux couleurs de la palette ; le nombre
   de pétales et la couleur varient selon l'identifiant pour
   que deux fleurs n'aient pas exactement le même dessin.
   --------------------------------------------------------- */
const COULEURS_PETALES = ['#EAA624', '#C85555', '#F4F3EE', '#E9C46A'];

function hachage(texte) {
  let h = 0;
  for (const c of texte) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export function illustrationSecours(fleur) {
  const h = hachage(fleur.id);
  const nbPetales = 5 + (h % 4);              // entre 5 et 8 pétales
  const couleur = COULEURS_PETALES[h % COULEURS_PETALES.length];
  const pas = 360 / nbPetales;
  let petales = '';
  for (let i = 0; i < nbPetales; i++) {
    petales += `<ellipse cx="100" cy="66" rx="15" ry="26" fill="${couleur}" stroke="#767B39" stroke-width="2" transform="rotate(${i * pas} 100 92)"/>`;
  }
  return `<svg class="illustration-secours" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration de ${fleur.nom}">
    <rect width="200" height="200" fill="#AADCF2"/>
    <circle cx="160" cy="40" r="22" fill="#F4F3EE" opacity=".55"/>
    <path d="M0 170 C40 150 70 182 110 166 C150 150 170 176 200 164 V200 H0Z" fill="#767B39" opacity=".35"/>
    <path d="M100 110 C98 140 104 160 100 200" stroke="#767B39" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M101 150 C120 132 140 134 150 140 C136 156 118 158 101 150Z" fill="#767B39"/>
    <path d="M99 168 C82 152 64 154 54 160 C68 174 86 176 99 168Z" fill="#767B39"/>
    ${petales}
    <circle cx="100" cy="92" r="13" fill="#767B39"/>
    <circle cx="100" cy="92" r="7" fill="#EAA624"/>
  </svg>`;
}

/**
 * Crée l'élément visuel d'une fleur : la photo si elle existe,
 * sinon l'illustration SVG. Jamais d'image cassée à l'écran.
 */
export function creerVisuelFleur(fleur, classe = 'visuel-fleur') {
  const conteneur = document.createElement('div');
  conteneur.className = classe;

  if (!fleur.image) {
    conteneur.innerHTML = illustrationSecours(fleur);
    return conteneur;
  }

  const img = document.createElement('img');
  img.src = fleur.image;
  img.alt = ''; // le nom n'est pas mis en alt pour ne pas donner la réponse
  img.loading = 'lazy';
  img.decoding = 'async';
  // Si le fichier est introuvable, on remplace l'image par le dessin
  img.addEventListener('error', () => {
    conteneur.innerHTML = illustrationSecours(fleur);
  }, { once: true });
  conteneur.appendChild(img);
  return conteneur;
}
