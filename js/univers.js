/* =========================================================
   univers.js
   L'univers de l'expédition : les 6 îles de la carte et Raffi,
   la mascotte qui grandit avec le joueur.
   Les modèles 3D (GLB) sont affichés avec <model-viewer>,
   un composant web chargé dans index.html.
   ========================================================= */

import * as progression from './progression.js';

/*
  Les îles, dans l'ordre de l'expédition.
  niveauRequis : index dans progression.NIVEAUX (0 = Graine, 1 = Pousse...).
  x, y : position de l'île sur la carte, en pourcentage.
*/
export const ILES = [
  {
    id: 'bocage', nom: 'Le Bocage', milieu: 'Prairies et haies d\'Europe', niveauRequis: 0, x: 12, y: 32,
    description: 'Des prés fleuris bordés de haies : le point de départ de toute botaniste. Coquelicots, bleuets et marguerites t\'y attendent.'
  },
  {
    id: 'garrigue', nom: 'La Garrigue', milieu: 'Bassin méditerranéen', niveauRequis: 0, x: 27, y: 68,
    description: 'Une terre sèche et parfumée, chauffée par le soleil. On y croise la lavande, l\'iris et l\'anémone.'
  },
  {
    id: 'cimes', nom: 'Les Cimes', milieu: 'Montagnes et alpages', niveauRequis: 1, x: 43, y: 30,
    description: 'Là-haut, les fleurs résistent au froid et au vent. L\'edelweiss et la gentiane y règnent.'
  },
  {
    id: 'orient', nom: 'Le Jardin d\'Orient', milieu: 'Asie tempérée', niveauRequis: 2, x: 58, y: 68,
    description: 'Des jardins paisibles où fleurissent le cerisier du Japon, la pivoine et la glycine.'
  },
  {
    id: 'ameriques', nom: 'Les Nouveaux Mondes', milieu: 'Les Amériques', niveauRequis: 3, x: 74, y: 31,
    description: 'Du tournesol des plaines à l\'orchidée des forêts de brume : les fleurs venues des Amériques.'
  },
  {
    id: 'jungle', nom: 'La Jungle de Sumatra', milieu: 'Tropiques d\'Asie et d\'Afrique', niveauRequis: 4, x: 88, y: 67,
    description: 'Le but de l\'expédition : la forêt tropicale où pousse la Rafflesia, la plus grande fleur du monde.'
  }
];

/*
  Les 5 stades de Raffi. Chaque stade couvre un ou plusieurs niveaux
  (index dans progression.NIVEAUX).
*/
export const STADES = [
  { id: 'graine', nom: 'Graine', niveaux: [0] },
  { id: 'pousse', nom: 'Pousse', niveaux: [1] },
  { id: 'bourgeon', nom: 'Bourgeon', niveaux: [2] },
  { id: 'eclose', nom: 'Éclose', niveaux: [3, 4] },
  { id: 'royale', nom: 'Rafflesia royale', niveaux: [5, 6] }
];

/* ---------------------- Îles ---------------------- */

export function trouverIle(id) {
  return ILES.find((ile) => ile.id === id);
}

/** Une île est ouverte quand le niveau du joueur atteint son niveau requis. */
export function ileDebloquee(ile, indexNiveau = progression.niveauPour().index) {
  return indexNiveau >= ile.niveauRequis;
}

/** Identifiants des îles ouvertes pour un niveau donné. */
export function ilesDebloquees(indexNiveau = progression.niveauPour().index) {
  return ILES.filter((ile) => ileDebloquee(ile, indexNiveau)).map((ile) => ile.id);
}

/** Nom du niveau à atteindre pour ouvrir une île. */
export function niveauRequisNom(ile) {
  return progression.NIVEAUX[ile.niveauRequis].nom;
}

export function imageIle(ile) {
  return `assets/3d/ile-${ile.id}.webp`;
}

export function modeleIle(ile) {
  return `assets/3d/ile-${ile.id}.glb`;
}

/* ---------------------- Raffi ---------------------- */

/** Stade de Raffi correspondant à un niveau (par défaut, le niveau actuel). */
export function stadePour(indexNiveau = progression.niveauPour().index) {
  return STADES.find((stade) => stade.niveaux.includes(indexNiveau)) ?? STADES[0];
}

/** Prochain stade de Raffi et le niveau qui le déclenche (null au dernier stade). */
export function prochainStade(stade) {
  const suivant = STADES[STADES.indexOf(stade) + 1];
  if (!suivant) return null;
  return { stade: suivant, niveau: progression.NIVEAUX[suivant.niveaux[0]].nom };
}

/* ---------------------- Affichage 3D ---------------------- */

/**
 * Crée un <model-viewer> pour un modèle GLB.
 * L'image <img slot="poster"> sert deux fois :
 *  - pendant le chargement du modèle, model-viewer l'affiche à sa place ;
 *  - si le composant n'a pas pu être chargé (hors ligne), le navigateur
 *    ne connaît pas la balise et affiche simplement l'image qu'elle contient.
 */
export function creerModele({ modele, image, alt, classe = '', interactif = false, rotation = true }) {
  const vue = document.createElement('model-viewer');
  vue.className = `modele ${classe}`;
  vue.setAttribute('src', modele);
  vue.setAttribute('alt', alt);
  vue.setAttribute('loading', 'eager');
  vue.setAttribute('reveal', 'auto');
  vue.setAttribute('shadow-intensity', '0.6');
  vue.setAttribute('exposure', '1.05');
  vue.setAttribute('interaction-prompt', 'none');
  if (rotation) {
    vue.setAttribute('auto-rotate', '');
    vue.setAttribute('auto-rotate-delay', '0');
    vue.setAttribute('rotation-per-second', '18deg');
  }
  // camera-controls : l'utilisateur peut faire tourner le modèle à la souris ou au doigt
  if (interactif) {
    vue.setAttribute('camera-controls', '');
    vue.setAttribute('disable-zoom', '');
    vue.setAttribute('touch-action', 'pan-y');
  }

  const affiche = document.createElement('img');
  affiche.slot = 'poster';
  affiche.src = image;
  affiche.alt = alt;
  affiche.className = 'modele__affiche';
  vue.appendChild(affiche);
  return vue;
}

/** Raffi en 3D, au stade demandé. */
export function creerRaffi(stade = stadePour(), classe = '') {
  return creerModele({
    modele: `assets/3d/raffi-${stade.id}.glb`,
    image: `assets/3d/raffi-${stade.id}.webp`,
    alt: `Raffi, stade ${stade.nom}`,
    classe: `modele--raffi ${classe}`,
    rotation: false
  });
}

/**
 * Place Raffi dans un conteneur, en ne recréant le modèle que si le stade a changé
 * (évite de recharger le fichier 3D à chaque visite d'écran).
 */
export function placerRaffi(conteneur, stade = stadePour()) {
  if (conteneur.dataset.stade === stade.id) return;
  conteneur.dataset.stade = stade.id;
  conteneur.querySelector('.modele')?.remove();
  conteneur.prepend(creerRaffi(stade));
}

/* ---------------------- Réactions de Raffi ---------------------- */

/**
 * Fait réagir Raffi : "joie" (rebond et pluie de pétales) ou "tristesse"
 * (il s'affaisse). L'animation est faite en CSS : on ajoute une classe,
 * puis on la retire pour pouvoir la rejouer à la réponse suivante.
 */
export function faireReagir(conteneur, reaction, message = '') {
  conteneur.classList.remove('raffi--joie', 'raffi--tristesse');
  void conteneur.offsetWidth; // force le navigateur à relancer l'animation
  conteneur.classList.add(`raffi--${reaction}`);

  const bulle = conteneur.querySelector('.raffi__bulle');
  if (bulle) {
    bulle.textContent = message;
    bulle.hidden = !message;
  }
  if (reaction === 'joie') pluieDePetales(conteneur);
}

/** Petits pétales SVG qui tombent autour de Raffi, puis disparaissent. */
export function pluieDePetales(conteneur, nombre = 14) {
  const couleurs = ['#C85555', '#EAA624', '#F4F3EE', '#E58A8A'];
  for (let i = 0; i < nombre; i++) {
    const petale = document.createElement('span');
    petale.className = 'petale';
    petale.style.setProperty('--x', `${Math.random() * 100}%`);
    petale.style.setProperty('--derive', `${(Math.random() - 0.5) * 80}px`);
    petale.style.setProperty('--duree', `${1.1 + Math.random() * 0.9}s`);
    petale.style.setProperty('--delai', `${Math.random() * 0.35}s`);
    petale.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1 C16 5 16 14 10 19 C4 14 4 5 10 1 Z" fill="${couleurs[i % couleurs.length]}" stroke="#4F5324" stroke-width="1.2"/></svg>`;
    conteneur.appendChild(petale);
    petale.addEventListener('animationend', () => petale.remove());
  }
}
