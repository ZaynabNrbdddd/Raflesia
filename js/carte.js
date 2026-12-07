/* =========================================================
   carte.js
   L'accueil en forme de carte d'expédition (les 6 îles et
   Raffi) et l'écran d'une île (diorama 3D, fleurs, modes).
   ========================================================= */

import { echapper } from './donnees.js';
import { icone, hydraterIcones } from './icones.js';
import * as progression from './progression.js';
import { ouvrirModale } from './modale.js';
import { creerCarteFleur, ouvrirFleur } from './encyclopedie.js';
import {
  ILES, trouverIle, ileDebloquee, ilesDebloquees, niveauRequisNom,
  imageIle, modeleIle, creerModele, stadePour, prochainStade, placerRaffi
} from './univers.js';

const dom = {
  iles: document.getElementById('carte-iles'),
  route: document.getElementById('carte-route'),
  ouvertes: document.getElementById('carte-ouvertes'),
  raffi: document.getElementById('raffi-accueil'),
  raffiStade: document.getElementById('raffi-stade'),
  raffiProchain: document.getElementById('raffi-prochain'),
  ileNom: document.getElementById('ile-nom'),
  ileMilieu: document.getElementById('ile-milieu'),
  ileScene: document.getElementById('ile-scene'),
  ileDescription: document.getElementById('ile-description'),
  ileDecouvertes: document.getElementById('ile-decouvertes'),
  ileMaitrisees: document.getElementById('ile-maitrisees'),
  ileTotal: document.getElementById('ile-total'),
  ileJauge: document.getElementById('ile-jauge'),
  ileBadge: document.getElementById('ile-badge-revision'),
  ileFleurs: document.getElementById('ile-fleurs')
};

let fleurs = [];
let rappels = {};       // fonctions fournies par app.js
let ileOuverte = null;  // île affichée sur l'écran "île"

export function initCarte(listeFleurs, fonctions) {
  fleurs = listeFleurs;
  rappels = fonctions;

  // La route pointillée relie les îles dans l'ordre de l'expédition
  dom.route.setAttribute('d', ILES.map((ile, i) => `${i ? 'L' : 'M'}${ile.x},${ile.y}`).join(' '));

  // Délégation : un seul écouteur pour toutes les îles de la carte
  dom.iles.addEventListener('click', (e) => {
    const bouton = e.target.closest('[data-ile]');
    if (bouton) choisirIle(trouverIle(bouton.dataset.ile));
  });

  // Boutons de mode de l'écran île : la partie est limitée à l'île ouverte
  document.querySelectorAll('[data-mode-ile]').forEach((bouton) => {
    bouton.addEventListener('click', () => rappels.choisirMode(bouton.dataset.modeIle, ileOuverte.id));
  });
  document.getElementById('btn-carnet-ile').addEventListener('click', () => rappels.ouvrirCarnet(ileOuverte.id));

  dom.ileFleurs.addEventListener('click', (e) => {
    const carte = e.target.closest('.carte-fleur');
    if (carte) ouvrirFleur(fleurs.find((f) => f.id === carte.dataset.id));
  });
}

/** Fleurs d'une île donnée. */
export function fleursDeIle(idIle) {
  return fleurs.filter((f) => f.biome === idIle);
}

/** Compteurs d'une île : fleurs découvertes et maîtrisées. */
function bilanIle(idIle) {
  const liste = fleursDeIle(idIle);
  return {
    total: liste.length,
    decouvertes: liste.filter((f) => progression.estDecouverte(f.id)).length,
    maitrisees: liste.filter((f) => progression.estMaitrisee(f.id)).length
  };
}

/* ---------------------- Accueil : la carte ---------------------- */

/** Redessine la carte et Raffi (appelée à chaque retour sur l'accueil). */
export function afficherCarte() {
  const niveau = progression.niveauPour();
  dom.ouvertes.textContent = ilesDebloquees(niveau.index).length;

  dom.iles.innerHTML = ILES.map((ile, i) => {
    const ouverte = ileDebloquee(ile, niveau.index);
    const bilan = bilanIle(ile.id);
    const etiquette = ouverte
      ? `<span class="ile-carte__compte">${bilan.decouvertes} / ${bilan.total} fleurs</span>`
      : `<span class="ile-carte__compte">${icone('cadenas')} Niveau ${echapper(niveauRequisNom(ile))}</span>`;
    // Position en pourcentage, et un délai différent pour que les îles ne flottent pas ensemble
    return `
      <button class="ile-carte ${ouverte ? '' : 'ile-carte--fermee'}" data-ile="${ile.id}"
        style="--x:${ile.x}%; --y:${ile.y}%; --delai:${i * -0.9}s"
        aria-label="${echapper(ile.nom)}${ouverte ? '' : ', île fermée'}">
        <img class="ile-carte__image" src="${imageIle(ile)}" alt="" loading="lazy">
        <span class="ile-carte__etiquette">
          <strong>${echapper(ile.nom)}</strong>
          ${etiquette}
        </span>
      </button>`;
  }).join('');

  // Raffi au stade correspondant au niveau du joueur
  const stade = stadePour(niveau.index);
  placerRaffi(dom.raffi, stade);
  dom.raffiStade.textContent = stade.nom;
  const prochain = prochainStade(stade);
  dom.raffiProchain.textContent = prochain
    ? `Prochain stade au niveau ${prochain.niveau}.`
    : 'Raffi a atteint sa forme ultime !';
}

function choisirIle(ile) {
  if (ileDebloquee(ile)) {
    ouvrirIle(ile.id);
    return;
  }
  const seuil = progression.NIVEAUX[ile.niveauRequis].seuil;
  ouvrirModale(`
    <div class="confirmation">
      <img class="confirmation__ile" src="${imageIle(ile)}" alt="">
      <h3>${echapper(ile.nom)} est encore fermée</h3>
      <p>Atteins le niveau <strong>${echapper(niveauRequisNom(ile))}</strong> pour y accoster :
      encore ${seuil - progression.getPoints()} points à gagner.</p>
      <p class="indice">${echapper(ile.description)}</p>
    </div>`, 'modale__contenu--etroit');
}

/* ---------------------- Écran d'une île ---------------------- */

export function ouvrirIle(idIle) {
  const ile = trouverIle(idIle);
  const changement = ileOuverte !== ile;
  ileOuverte = ile;

  dom.ileNom.textContent = ile.nom;
  dom.ileMilieu.textContent = ile.milieu;
  dom.ileDescription.textContent = ile.description;

  // Le diorama 3D n'est recréé que si l'on change d'île
  if (changement) {
    dom.ileScene.querySelector('.modele')?.remove();
    dom.ileScene.prepend(creerModele({
      modele: modeleIle(ile),
      image: imageIle(ile),
      alt: `Diorama de l'île ${ile.nom}`,
      classe: 'modele--ile',
      interactif: true
    }));
  }
  rappels.allerA('ile');
}

/** Met à jour les chiffres et les fleurs de l'île (appelée par allerA). */
export function rafraichirIle() {
  if (!ileOuverte) return;
  const bilan = bilanIle(ileOuverte.id);
  dom.ileDecouvertes.textContent = bilan.decouvertes;
  dom.ileMaitrisees.textContent = bilan.maitrisees;
  dom.ileTotal.textContent = bilan.total;
  dom.ileJauge.style.width = `${Math.round((bilan.maitrisees / bilan.total) * 100)}%`;

  const nb = rappels.nombreAReviser(ileOuverte.id);
  dom.ileBadge.hidden = nb === 0;
  dom.ileBadge.textContent = nb;

  // Les fleurs découvertes d'abord, puis les autres, par ordre alphabétique
  const liste = fleursDeIle(ileOuverte.id)
    .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
    .sort((a, b) => progression.estDecouverte(b.id) - progression.estDecouverte(a.id));
  dom.ileFleurs.innerHTML = '';
  liste.forEach((f) => dom.ileFleurs.appendChild(creerCarteFleur(f)));
}

export function getIleOuverte() {
  return ileOuverte;
}

hydraterIcones(document.getElementById('ecran-ile'));
