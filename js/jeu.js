/* =========================================================
   jeu.js
   Moteur de quiz commun aux modes Observation, Recherche,
   Révision et Challenge.
   ========================================================= */

import { melanger, tirerAuHasard, echapper } from './donnees.js';
import { icone, hydraterIcones, creerVisuelFleur } from './icones.js';
import * as progression from './progression.js';
import { demanderConfirmation } from './modale.js';
import { trouverIle, ilesDebloquees, placerRaffi, stadePour, faireReagir } from './univers.js';

const NB_QUESTIONS = 10;
const NB_VIES = 3;
const NB_PROPOSITIONS = 4;

/*
  Configuration des modes.
  type "image" : on montre une photo, on choisit parmi 4 noms.
  type "nom"   : on montre un nom, on choisit parmi 4 photos.
  type "mixte" : chaque question tire l'un des deux types au hasard.
*/
export const MODES = {
  observation: { titre: 'Observation', type: 'image', questions: NB_QUESTIONS, vies: NB_VIES },
  recherche: { titre: 'Recherche', type: 'nom', questions: NB_QUESTIONS, vies: NB_VIES },
  revision: { titre: 'Révision', type: 'mixte', questions: NB_QUESTIONS, vies: NB_VIES },
  challenge: { titre: 'Challenge', type: 'mixte', questions: Infinity, vies: 1 }
};

// Petites phrases de Raffi après chaque réponse
const PHRASES_JOIE = ['Bien vu !', 'Exact !', 'Bravo !', 'Quel coup d\'œil !', 'On continue !'];
const PHRASES_TRISTESSE = ['Oups...', 'Presque !', 'On la retiendra !', 'Pas grave, on apprend !'];

// Éléments du DOM utilisés par le jeu
const dom = {
  modeNom: document.getElementById('jeu-mode-nom'),
  ile: document.getElementById('jeu-ile'),
  raffi: document.getElementById('jeu-raffi'),
  compteur: document.getElementById('jeu-compteur'),
  vies: document.getElementById('jeu-vies'),
  points: document.getElementById('jeu-points'),
  barre: document.getElementById('jeu-barre'),
  question: document.getElementById('jeu-question'),
  reponses: document.getElementById('jeu-reponses'),
  retour: document.getElementById('jeu-retour'),
  retourIcone: document.getElementById('retour-icone'),
  retourTitre: document.getElementById('retour-titre'),
  retourDetail: document.getElementById('retour-detail'),
  retourAnecdote: document.getElementById('retour-anecdote'),
  btnSuivant: document.getElementById('btn-suivant'),
  btnQuitter: document.getElementById('btn-quitter')
};

let toutesLesFleurs = [];
let partie = null;          // état de la partie en cours
let rappels = {};           // fonctions fournies par app.js (navigation, résultats)

/** Initialise le moteur : appelée une seule fois au démarrage. */
export function initJeu(fleurs, fonctions) {
  toutesLesFleurs = fleurs;
  rappels = fonctions;

  dom.btnSuivant.addEventListener('click', questionSuivante);
  dom.btnQuitter.addEventListener('click', quitter);
  document.addEventListener('keydown', gererClavier);
}

/**
 * Terrain de jeu : les fleurs d'une île, ou (biome = null) celles
 * de toutes les îles déjà ouvertes par le joueur.
 */
function fleursDuTerrain(biome) {
  if (biome) return toutesLesFleurs.filter((f) => f.biome === biome);
  const ouvertes = ilesDebloquees();
  return toutesLesFleurs.filter((f) => ouvertes.includes(f.biome));
}

/**
 * Prépare la liste des fleurs à interroger selon le mode.
 * Les fleurs pas encore maîtrisées passent en priorité.
 */
function preparerFile(mode, terrain) {
  if (mode === 'revision') {
    const ids = progression.getIdsAReviser();
    return melanger(terrain.filter((f) => ids.includes(f.id)));
  }
  // sort() est stable : l'ordre aléatoire est conservé à l'intérieur des deux groupes
  return melanger(terrain)
    .sort((a, b) => progression.estMaitrisee(a.id) - progression.estMaitrisee(b.id));
}

/** Nombre de fleurs à réviser, pour une île ou pour toutes les îles ouvertes. */
export function nombreAReviser(biome = null) {
  const ids = progression.getIdsAReviser();
  return fleursDuTerrain(biome).filter((f) => ids.includes(f.id)).length;
}

/**
 * Lance une nouvelle partie dans le mode demandé.
 * biome : identifiant d'une île, ou null pour le monde entier.
 */
export function demarrerPartie(mode, biome = null) {
  const config = MODES[mode];
  const terrain = fleursDuTerrain(biome);
  const file = preparerFile(mode, terrain);

  partie = {
    mode,
    biome,
    terrain,
    config,
    file,
    total: Math.min(config.questions, file.length), // Infinity pour le Challenge
    numero: 0,
    vies: config.vies,
    bonnes: 0,
    mauvaises: 0,
    points: 0,
    erreurs: [],        // fleurs ratées pendant la partie
    maitrisees: [],     // fleurs maîtrisées pendant la partie
    niveauDepart: progression.niveauPour().index,
    question: null,
    aRepondu: false
  };

  dom.modeNom.textContent = config.titre;
  dom.ile.textContent = biome ? trouverIle(biome).nom : 'Monde entier';
  placerRaffi(dom.raffi, stadePour());
  dom.raffi.classList.remove('raffi--joie', 'raffi--tristesse');
  dom.raffi.querySelector('.raffi__bulle').hidden = true;
  afficherVies();
  dom.points.textContent = '0';
  rappels.allerA('jeu');
  questionSuivante();
}

/** Indique si la partie doit s'arrêter. */
function partieTerminee() {
  return partie.vies <= 0 || partie.numero >= partie.total;
}

/** Passe à la question suivante, ou termine la partie. */
function questionSuivante() {
  if (!partie) return;
  if (partie.numero > 0 && partieTerminee()) {
    terminerPartie();
    return;
  }

  // Challenge : quand toutes les fleurs sont passées, on remélange
  if (partie.mode === 'challenge' && partie.numero >= partie.file.length) {
    partie.file = partie.file.concat(melanger(partie.terrain));
  }

  const fleur = partie.file[partie.numero];
  partie.numero++;
  partie.aRepondu = false;

  // Type de question : fixe ou tiré au hasard en mode mixte
  let type = partie.config.type;
  if (type === 'mixte') type = Math.random() < 0.5 ? 'image' : 'nom';

  // 3 distracteurs tirés au hasard, différents de la bonne réponse et entre eux,
  // pris sur la même île quand c'est possible (les questions restent cohérentes)
  const reserve = partie.terrain.length >= NB_PROPOSITIONS ? partie.terrain : toutesLesFleurs;
  const distracteurs = tirerAuHasard(reserve, NB_PROPOSITIONS - 1, [fleur.id]);
  const propositions = melanger([fleur, ...distracteurs]);

  partie.question = { fleur, type, propositions };
  afficherQuestion();
}

/* ---------------------- Affichage ---------------------- */

function afficherVies() {
  let html = '';
  for (let i = 0; i < partie.config.vies; i++) {
    const pleine = i < partie.vies;
    html += `<span class="vie ${pleine ? '' : 'vie--perdue'}">${icone(pleine ? 'coeur' : 'coeur-vide')}</span>`;
  }
  dom.vies.innerHTML = html;
}

function afficherEntete() {
  if (partie.mode === 'challenge') {
    dom.compteur.textContent = `Série en cours : ${partie.bonnes}`;
    dom.barre.style.width = '100%';
  } else {
    dom.compteur.textContent = `Question ${partie.numero} / ${partie.total}`;
    dom.barre.style.width = `${((partie.numero - 1) / partie.total) * 100}%`;
  }
}

function afficherQuestion() {
  const { fleur, type, propositions } = partie.question;
  afficherEntete();
  dom.retour.hidden = true;
  dom.question.innerHTML = '';
  dom.reponses.innerHTML = '';
  dom.reponses.className = `jeu__reponses jeu__reponses--${type === 'image' ? 'noms' : 'images'}`;

  if (type === 'image') {
    // Une photo, quatre noms
    dom.question.className = 'jeu__question jeu__question--image carte-feston';
    dom.question.appendChild(creerVisuelFleur(fleur, 'visuel-fleur visuel-fleur--grand'));
    dom.question.insertAdjacentHTML('beforeend', '<p class="jeu__consigne">Quelle est cette fleur ?</p>');

    propositions.forEach((f, i) => {
      const bouton = creerBoutonReponse(f, i);
      bouton.innerHTML = `<span class="reponse__touche">${i + 1}</span><span class="reponse__nom">${echapper(f.nom)}</span>`;
      dom.reponses.appendChild(bouton);
    });
  } else {
    // Un nom, quatre photos
    dom.question.className = 'jeu__question jeu__question--nom carte-feston';
    dom.question.innerHTML = `
      <p class="jeu__consigne">Retrouve la photo de :</p>
      <p class="jeu__nom-fleur">${echapper(fleur.nom)}</p>
      <p class="jeu__nom-latin">${echapper(fleur.nomLatin)}</p>`;

    propositions.forEach((f, i) => {
      const bouton = creerBoutonReponse(f, i);
      bouton.classList.add('reponse--image');
      bouton.appendChild(creerVisuelFleur(f, 'visuel-fleur'));
      bouton.insertAdjacentHTML('beforeend',
        `<span class="reponse__touche">${i + 1}</span><span class="reponse__legende">${echapper(f.nom)}</span>`);
      bouton.setAttribute('aria-label', `Proposition ${i + 1}`);
      dom.reponses.appendChild(bouton);
    });
  }
}

function creerBoutonReponse(fleur, index) {
  const bouton = document.createElement('button');
  bouton.className = 'reponse';
  bouton.dataset.id = fleur.id;
  bouton.style.setProperty('--delai', `${index * 60}ms`);
  bouton.addEventListener('click', () => repondre(fleur.id));
  return bouton;
}

/* ---------------------- Réponse ---------------------- */

function repondre(idChoisi) {
  if (!partie || partie.aRepondu) return; // empêche le double clic
  partie.aRepondu = true;

  const { fleur } = partie.question;
  const estCorrecte = idChoisi === fleur.id;
  const bilan = progression.enregistrerReponse(fleur, estCorrecte);

  if (estCorrecte) {
    partie.bonnes++;
    partie.points += bilan.pointsGagnes;
    if (bilan.nouvelleMaitrise) partie.maitrisees.push(fleur);
  } else {
    partie.mauvaises++;
    partie.vies--;
    partie.erreurs.push(fleur);
  }

  // Retour visuel sur les boutons : bonne réponse toujours mise en valeur
  dom.reponses.querySelectorAll('.reponse').forEach((bouton) => {
    bouton.disabled = true;
    if (bouton.dataset.id === fleur.id) bouton.classList.add('reponse--correcte');
    else if (bouton.dataset.id === idChoisi) bouton.classList.add('reponse--fausse');
    else bouton.classList.add('reponse--estompee');
  });
  dom.reponses.classList.add('jeu__reponses--revelees');

  dom.points.textContent = partie.points;
  afficherVies();
  afficherRetour(estCorrecte, fleur, bilan);

  // Raffi réagit : rebond et pétales, ou il s'affaisse un instant
  const phrases = estCorrecte ? PHRASES_JOIE : PHRASES_TRISTESSE;
  faireReagir(dom.raffi, estCorrecte ? 'joie' : 'tristesse', phrases[Math.floor(Math.random() * phrases.length)]);
}

function afficherRetour(estCorrecte, fleur, bilan) {
  dom.retour.hidden = false;
  dom.retour.className = `retour ${estCorrecte ? 'retour--correct' : 'retour--faux'}`;
  dom.retourIcone.innerHTML = icone(estCorrecte ? 'valide' : 'invalide');

  if (estCorrecte) {
    dom.retourTitre.textContent = bilan.nouvelleMaitrise ? 'Bravo, fleur maîtrisée !' : 'Bonne réponse !';
    dom.retourDetail.textContent = `+${bilan.pointsGagnes} points`;
  } else {
    dom.retourTitre.textContent = 'Ce n\'est pas ça...';
    dom.retourDetail.innerHTML = `La bonne réponse était <strong>${echapper(fleur.nom)}</strong> <em>(${echapper(fleur.nomLatin)})</em>`;
  }
  dom.retourAnecdote.innerHTML = `${icone('ampoule')}<span>${echapper(fleur.anecdote)}</span>`;

  // Libellé du bouton selon la suite
  dom.btnSuivant.innerHTML = partieTerminee()
    ? `Voir les résultats ${icone('fleche')}`
    : `Continuer ${icone('fleche')}`;
  if (partie.mode !== 'challenge') {
    dom.barre.style.width = `${(partie.numero / partie.total) * 100}%`;
  } else {
    dom.compteur.textContent = `Série en cours : ${partie.bonnes}`;
  }
  dom.btnSuivant.focus({ preventScroll: true });
  dom.retour.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ---------------------- Fin de partie ---------------------- */

function terminerPartie() {
  const p = partie;
  partie = null;

  const niveau = progression.niveauPour();
  const resultat = {
    mode: p.mode,
    biome: p.biome,
    titreMode: p.config.titre,
    bonnes: p.bonnes,
    mauvaises: p.mauvaises,
    total: p.mode === 'challenge' ? null : p.total,
    points: p.points,
    sansVie: p.vies <= 0 && p.mode !== 'challenge',
    erreurs: p.erreurs,
    maitrisees: p.maitrisees,
    nouveauNiveau: niveau.index > p.niveauDepart ? niveau.actuel.nom : null,
    niveauDepart: p.niveauDepart,
    niveauFin: niveau.index,
    nouveauRecord: p.mode === 'challenge' ? progression.enregistrerChallenge(p.bonnes) : false,
    record: progression.getRecordChallenge()
  };
  rappels.afficherResultats(resultat);
}

async function quitter() {
  if (!partie) return;
  const confirme = await demanderConfirmation({
    titre: 'Quitter la partie ?',
    message: 'Les réponses déjà données restent comptées dans ta progression.',
    texteConfirmer: 'Quitter'
  });
  if (confirme && partie) {
    // Retour sur l'île si la partie s'y déroulait, sinon sur la carte
    const destination = partie.biome ? 'ile' : 'accueil';
    partie = null;
    rappels.allerA(destination);
  }
}

/** Raccourcis clavier : touches 1 à 4 pour répondre. */
function gererClavier(e) {
  if (!partie || document.querySelector('#modale[open]')) return;
  const index = Number(e.key) - 1;
  if (!partie.aRepondu && index >= 0 && index < NB_PROPOSITIONS) {
    const bouton = dom.reponses.querySelectorAll('.reponse')[index];
    if (bouton) bouton.click();
  }
}

// Rend les icônes statiques de l'écran de jeu
hydraterIcones(document.getElementById('ecran-jeu'));
