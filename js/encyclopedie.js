/* =========================================================
   encyclopedie.js
   Le carnet d'expédition : une page par île, recherche,
   filtres et fiche détaillée. Les fleurs jamais rencontrées
   en jeu restent verrouillées (grisées) jusqu'à leur
   première apparition.
   ========================================================= */

import { valeursDistinctes, echapper } from './donnees.js';
import { icone, creerVisuelFleur } from './icones.js';
import { ouvrirModale } from './modale.js';
import * as progression from './progression.js';
import { ILES, trouverIle, ileDebloquee, niveauRequisNom, imageIle } from './univers.js';

const ORDRE_SAISONS = ['Printemps', 'Été', 'Automne', 'Hiver'];

const dom = {
  grille: document.getElementById('grille-fleurs'),
  vide: document.getElementById('encyclo-vide'),
  recherche: document.getElementById('filtre-recherche'),
  famille: document.getElementById('filtre-famille'),
  saison: document.getElementById('filtre-saison'),
  decouvertes: document.getElementById('filtre-decouvertes'),
  onglets: document.getElementById('carnet-onglets'),
  page: document.getElementById('carnet-page'),
  compteur: document.getElementById('encyclo-decouvertes'),
  total: document.getElementById('encyclo-total')
};

let fleurs = [];
let ileChoisie = '';  // page du carnet affichée ('' = toutes les îles)

export function initEncyclopedie(listeFleurs) {
  fleurs = [...listeFleurs].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));

  // Remplissage des listes déroulantes à partir des données
  valeursDistinctes(fleurs, 'famille').forEach((famille) => {
    dom.famille.add(new Option(famille, famille));
  });
  ORDRE_SAISONS.filter((s) => valeursDistinctes(fleurs, 'saison').includes(s))
    .forEach((saison) => dom.saison.add(new Option(saison, saison)));

  // Chaque changement de filtre relance l'affichage
  dom.recherche.addEventListener('input', afficherEncyclopedie);
  [dom.famille, dom.saison, dom.decouvertes].forEach((el) => el.addEventListener('change', afficherEncyclopedie));

  // Un seul écouteur pour toute la grille (délégation d'événements)
  dom.grille.addEventListener('click', (e) => {
    const carte = e.target.closest('.carte-fleur');
    if (carte) ouvrirFleur(fleurs.find((f) => f.id === carte.dataset.id));
  });

  // Onglets : une page par île
  dom.onglets.addEventListener('click', (e) => {
    const onglet = e.target.closest('[data-page]');
    if (!onglet) return;
    ileChoisie = onglet.dataset.page;
    afficherEncyclopedie();
  });
}

/** Ouvre le carnet directement sur la page d'une île (depuis l'écran île). */
export function choisirPageCarnet(idIle = '') {
  ileChoisie = idIle;
}

/** Clic sur une fleur : fiche complète si découverte, sinon un indice. */
export function ouvrirFleur(fleur) {
  if (progression.estDecouverte(fleur.id)) ouvrirFiche(fleur);
  else ouvrirFicheVerrouillee(fleur);
}

/** Onglets des pages, avec le nombre de fleurs découvertes par île. */
function afficherOnglets() {
  const onglet = (id, texte, detail, fermee = false) => `
    <button class="onglet ${ileChoisie === id ? 'onglet--actif' : ''} ${fermee ? 'onglet--fermee' : ''}"
      role="tab" aria-selected="${ileChoisie === id}" data-page="${id}">
      ${fermee ? icone('cadenas') : ''}<span>${echapper(texte)}</span><small>${detail}</small>
    </button>`;

  const decouvertesDe = (liste) => liste.filter((f) => progression.estDecouverte(f.id)).length;
  let html = onglet('', 'Toutes les îles', `${decouvertesDe(fleurs)} / ${fleurs.length}`);
  ILES.forEach((ile) => {
    const liste = fleurs.filter((f) => f.biome === ile.id);
    html += onglet(ile.id, ile.nom, `${decouvertesDe(liste)} / ${liste.length}`, !ileDebloquee(ile));
  });
  dom.onglets.innerHTML = html;

  // En-tête de page : l'île, son milieu et sa description
  const ile = trouverIle(ileChoisie);
  dom.page.hidden = !ile;
  if (ile) {
    dom.page.innerHTML = `
      <img class="carnet__page-image" src="${imageIle(ile)}" alt="">
      <div>
        <p class="page__surtitre">${echapper(ile.milieu)}</p>
        <h3>${echapper(ile.nom)}</h3>
        <p>${echapper(ile.description)}</p>
        ${ileDebloquee(ile) ? '' : `<p class="carnet__page-fermee">${icone('cadenas')} Île fermée : elle s'ouvre au niveau ${echapper(niveauRequisNom(ile))}.</p>`}
      </div>`;
  }
}

/** Retire accents et majuscules pour une recherche plus tolérante. */
function normaliser(texte) {
  return texte.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

function correspondAuxFiltres(fleur) {
  const decouverte = progression.estDecouverte(fleur.id);
  const texte = normaliser(dom.recherche.value);

  if (ileChoisie && fleur.biome !== ileChoisie) return false;
  if (dom.decouvertes.checked && !decouverte) return false;
  if (dom.famille.value && fleur.famille !== dom.famille.value) return false;
  if (dom.saison.value && !fleur.saison.includes(dom.saison.value)) return false;
  if (texte) {
    // On ne cherche que dans les noms visibles : une fleur verrouillée ne se trahit pas
    if (!decouverte) return false;
    const cible = normaliser(`${fleur.nom} ${fleur.nomLatin}`);
    if (!cible.includes(texte)) return false;
  }
  return true;
}

/** Affiche (ou réaffiche) la grille selon les filtres actifs. */
export function afficherEncyclopedie() {
  afficherOnglets();
  const nbDecouvertes = fleurs.filter((f) => progression.estDecouverte(f.id)).length;
  dom.compteur.textContent = nbDecouvertes;
  dom.total.textContent = fleurs.length;

  // Les fleurs découvertes d'abord, puis les fleurs verrouillées (ordre alphabétique conservé)
  const visibles = fleurs
    .filter(correspondAuxFiltres)
    .sort((a, b) => progression.estDecouverte(b.id) - progression.estDecouverte(a.id));
  dom.grille.innerHTML = '';
  dom.vide.hidden = visibles.length > 0;

  visibles.forEach((fleur) => dom.grille.appendChild(creerCarteFleur(fleur)));
}

/** Carte d'une fleur dans une grille (carnet ou écran île). */
export function creerCarteFleur(fleur) {
  const decouverte = progression.estDecouverte(fleur.id);
  const carte = document.createElement('button');
  carte.className = `carte-fleur ${decouverte ? '' : 'carte-fleur--verrouillee'}`;
  carte.dataset.id = fleur.id;

  carte.appendChild(creerVisuelFleur(fleur, 'visuel-fleur carte-fleur__visuel'));

  if (decouverte) {
    const maitrise = progression.estMaitrisee(fleur.id);
    carte.insertAdjacentHTML('beforeend', `
      ${maitrise ? `<span class="carte-fleur__sceau" title="Fleur maîtrisée">${icone('etoile')}</span>` : ''}
      <span class="carte-fleur__infos">
        <strong class="carte-fleur__nom">${echapper(fleur.nom)}</strong>
        <em class="carte-fleur__latin">${echapper(fleur.nomLatin)}</em>
        ${pastillesMaitrise(fleur.id)}
      </span>`);
  } else {
    carte.setAttribute('aria-label', 'Fleur non découverte');
    carte.insertAdjacentHTML('beforeend', `
      <span class="carte-fleur__cadenas">${icone('cadenas')}</span>
      <span class="carte-fleur__infos">
        <strong class="carte-fleur__nom">Fleur inconnue</strong>
        <em class="carte-fleur__latin">${echapper(fleur.famille)}</em>
      </span>`);
  }
  return carte;
}

/** Trois pastilles : une par bonne réponse, jusqu'à la maîtrise. */
function pastillesMaitrise(id) {
  const bonnes = Math.min(progression.bonnesReponses(id), progression.BONNES_REPONSES_POUR_MAITRISER);
  let html = '<span class="pastilles" aria-label="Progression vers la maîtrise">';
  for (let i = 0; i < progression.BONNES_REPONSES_POUR_MAITRISER; i++) {
    html += `<span class="pastille ${i < bonnes ? 'pastille--pleine' : ''}"></span>`;
  }
  return html + '</span>';
}

function difficulteTexte(niveau) {
  return ['Facile', 'Intermédiaire', 'Difficile'][niveau - 1] ?? '';
}

/** Fiche détaillée d'une fleur découverte. */
function ouvrirFiche(fleur) {
  const bonnes = progression.bonnesReponses(fleur.id);
  const zone = ouvrirModale(`
    <article class="fiche">
      <div class="fiche__visuel"></div>
      <div class="fiche__texte">
        <p class="fiche__famille">${echapper(fleur.famille)}</p>
        <h3 class="fiche__nom">${echapper(fleur.nom)}</h3>
        <p class="fiche__latin">${echapper(fleur.nomLatin)}</p>

        <ul class="fiche__infos">
          <li>${icone('globe')}<span><small>Origine</small>${echapper(fleur.origine)}</span></li>
          <li>${icone('feuille')}<span><small>Île de l'expédition</small>${echapper(trouverIle(fleur.biome).nom)}</span></li>
          <li>${icone('soleil')}<span><small>Floraison</small>${echapper(fleur.saison.join(', '))}</span></li>
          <li>${icone('palette')}<span><small>Couleurs</small>${echapper(fleur.couleurs.join(', '))}</span></li>
          <li>${icone('niveau')}<span><small>Difficulté</small>${difficulteTexte(fleur.difficulte)}</span></li>
        </ul>

        <p class="fiche__description">${echapper(fleur.description)}</p>
        <p class="fiche__anecdote">${icone('ampoule')}<span>${echapper(fleur.anecdote)}</span></p>

        <div class="fiche__maitrise">
          ${pastillesMaitrise(fleur.id)}
          <span>${progression.estMaitrisee(fleur.id)
            ? 'Fleur maîtrisée'
            : `${bonnes} bonne${bonnes > 1 ? 's' : ''} réponse${bonnes > 1 ? 's' : ''} sur ${progression.BONNES_REPONSES_POUR_MAITRISER} pour la maîtriser`}</span>
        </div>
        <p class="fiche__credit">${icone('appareil')}<span>Photo : ${echapper(fleur.credit.auteur)}, ${echapper(fleur.credit.licence)}</span></p>
      </div>
    </article>`, 'modale__contenu--large');
  zone.querySelector('.fiche__visuel').appendChild(creerVisuelFleur(fleur, 'visuel-fleur'));
}

/** Petite fenêtre pour une fleur encore verrouillée, avec un indice. */
function ouvrirFicheVerrouillee(fleur) {
  const ile = trouverIle(fleur.biome);
  ouvrirModale(`
    <div class="confirmation">
      <span class="confirmation__icone confirmation__icone--olive">${icone('cadenas')}</span>
      <h3>Fleur pas encore découverte</h3>
      <p>Rencontre-la au cours d'une partie sur <strong>${echapper(ile.nom)}</strong> pour débloquer sa fiche.</p>
      <p class="indice"><strong>Indice :</strong> famille des ${echapper(fleur.famille)}, originaire de : ${echapper(fleur.origine)}.</p>
      ${ileDebloquee(ile) ? '' : `<p class="indice">${icone('cadenas')} Cette île s'ouvre au niveau ${echapper(niveauRequisNom(ile))}.</p>`}
    </div>`, 'modale__contenu--etroit');
}
