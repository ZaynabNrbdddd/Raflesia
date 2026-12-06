/* =========================================================
   encyclopedie.js
   Grille de toutes les fleurs, recherche, filtres et fiche
   détaillée. Les fleurs jamais rencontrées en jeu restent
   verrouillées (grisées) jusqu'à leur première apparition.
   ========================================================= */

import { valeursDistinctes, echapper } from './donnees.js';
import { icone, creerVisuelFleur } from './icones.js';
import { ouvrirModale } from './modale.js';
import * as progression from './progression.js';

const ORDRE_SAISONS = ['Printemps', 'Été', 'Automne', 'Hiver'];

const dom = {
  grille: document.getElementById('grille-fleurs'),
  vide: document.getElementById('encyclo-vide'),
  recherche: document.getElementById('filtre-recherche'),
  famille: document.getElementById('filtre-famille'),
  saison: document.getElementById('filtre-saison'),
  decouvertes: document.getElementById('filtre-decouvertes'),
  compteur: document.getElementById('encyclo-decouvertes'),
  total: document.getElementById('encyclo-total')
};

let fleurs = [];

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
    if (!carte) return;
    const fleur = fleurs.find((f) => f.id === carte.dataset.id);
    if (progression.estDecouverte(fleur.id)) ouvrirFiche(fleur);
    else ouvrirFicheVerrouillee(fleur);
  });
}

/** Retire accents et majuscules pour une recherche plus tolérante. */
function normaliser(texte) {
  return texte.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

function correspondAuxFiltres(fleur) {
  const decouverte = progression.estDecouverte(fleur.id);
  const texte = normaliser(dom.recherche.value);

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
  const nbDecouvertes = fleurs.filter((f) => progression.estDecouverte(f.id)).length;
  dom.compteur.textContent = nbDecouvertes;
  dom.total.textContent = fleurs.length;

  // Les fleurs découvertes d'abord, puis les fleurs verrouillées (ordre alphabétique conservé)
  const visibles = fleurs
    .filter(correspondAuxFiltres)
    .sort((a, b) => progression.estDecouverte(b.id) - progression.estDecouverte(a.id));
  dom.grille.innerHTML = '';
  dom.vide.hidden = visibles.length > 0;

  visibles.forEach((fleur) => dom.grille.appendChild(creerCarte(fleur)));
}

function creerCarte(fleur) {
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
  ouvrirModale(`
    <div class="confirmation">
      <span class="confirmation__icone confirmation__icone--olive">${icone('cadenas')}</span>
      <h3>Fleur pas encore découverte</h3>
      <p>Rencontre-la au cours d'une partie pour débloquer sa fiche.</p>
      <p class="indice"><strong>Indice :</strong> famille des ${echapper(fleur.famille)}, originaire de : ${echapper(fleur.origine)}.</p>
    </div>`, 'modale__contenu--etroit');
}
