/* =========================================================
   app.js
   Point d'entrée de Raflesia : charge les données, gère la
   navigation entre les écrans et relie les différents modules.
   ========================================================= */

import { chargerFleurs, echapper } from './donnees.js';
import { hydraterIcones, icone } from './icones.js';
import * as progression from './progression.js';
import { initJeu, demarrerPartie, nombreAReviser } from './jeu.js';
import { initEncyclopedie, afficherEncyclopedie, choisirPageCarnet } from './encyclopedie.js';
import { ouvrirModale, demanderConfirmation, fermerModale } from './modale.js';
import { initCarte, afficherCarte, rafraichirIle } from './carte.js';
import { ILES, stadePour, placerRaffi, faireReagir, pluieDePetales } from './univers.js';

let fleurs = [];
let dernierMode = 'observation';
let dernierBiome = null;        // île de la dernière partie (null = monde entier)
let minuteurEvolution = null;

/* ---------------------- Navigation ---------------------- */

/**
 * Affiche un seul écran à la fois : on retire la classe "ecran--actif"
 * de tous les écrans puis on l'ajoute à celui demandé.
 */
function allerA(nomEcran) {
  document.querySelectorAll('.ecran').forEach((ecran) => ecran.classList.remove('ecran--actif'));
  document.getElementById(`ecran-${nomEcran}`).classList.add('ecran--actif');
  window.scrollTo(0, 0);

  // Certains écrans doivent être rafraîchis à chaque visite
  if (nomEcran === 'accueil') mettreAJourStats();
  if (nomEcran === 'ile') rafraichirIle();
  if (nomEcran === 'encyclopedie') afficherEncyclopedie();
}

/* ---------------------- Accueil ---------------------- */

function mettreAJourStats() {
  const points = progression.getPoints();
  const { actuel, suivant, ratio } = progression.niveauPour(points);

  document.getElementById('stat-niveau').textContent = actuel.nom;
  document.getElementById('jauge-niveau').style.width = `${Math.round(ratio * 100)}%`;
  document.querySelector('.jauge').setAttribute('aria-valuenow', Math.round(ratio * 100));
  document.getElementById('stat-prochain').textContent = suivant
    ? `${suivant.seuil - points} pts avant ${suivant.nom}`
    : 'Niveau maximum atteint';

  document.getElementById('stat-points').textContent = points;
  document.getElementById('stat-maitrisees').textContent = progression.nombreMaitrisees();
  document.getElementById('stat-total').textContent = fleurs.length;
  document.getElementById('stat-record').textContent = progression.getRecordChallenge();

  // Pastille sur la carte Révision : nombre de fleurs à revoir
  const nb = nombreAReviser();
  const badge = document.getElementById('badge-revision');
  badge.hidden = nb === 0;
  badge.textContent = nb;

  afficherCarte();
}

/** Ouvre le carnet d'expédition, éventuellement sur la page d'une île. */
function ouvrirCarnet(idIle = '') {
  choisirPageCarnet(idIle);
  allerA('encyclopedie');
}

/**
 * Clic sur un mode de jeu.
 * biome : l'île sur laquelle jouer, ou null pour le monde entier.
 */
function choisirMode(mode, biome = null) {
  if (mode === 'encyclopedie') {
    ouvrirCarnet();
    return;
  }
  if (mode === 'revision' && nombreAReviser(biome) === 0) {
    ouvrirModale(`
      <div class="confirmation">
        <span class="confirmation__icone confirmation__icone--olive">${icone('valide')}</span>
        <h3>Rien à réviser pour l'instant</h3>
        <p>Tu n'as aucune erreur en attente. Joue en Observation ou en Recherche :
        chaque fleur ratée viendra se ranger ici pour une seconde chance.</p>
        <div class="confirmation__actions">
          <button class="bouton bouton--principal" data-lancer="observation">Jouer en Observation</button>
        </div>
      </div>`, 'modale__contenu--etroit')
      .querySelector('[data-lancer]').addEventListener('click', () => {
        fermerModale();
        lancer('observation', biome);
      });
    return;
  }
  lancer(mode, biome);
}

function lancer(mode, biome = null) {
  dernierMode = mode;
  dernierBiome = biome;
  demarrerPartie(mode, biome);
}

async function reinitialiser() {
  const confirme = await demanderConfirmation({
    titre: 'Réinitialiser la progression ?',
    message: 'Tes points, ton niveau, les fleurs découvertes et ton record seront effacés. Cette action est définitive.',
    texteConfirmer: 'Tout effacer'
  });
  if (confirme) {
    progression.reinitialiser();
    mettreAJourStats();
  }
}

/* ---------------------- Résultats ---------------------- */

function afficherResultats(r) {
  const titre = document.getElementById('resultats-titre');
  const sousTitre = document.getElementById('resultats-sous-titre');
  const score = document.getElementById('resultats-score');
  const scoreLabel = document.getElementById('resultats-score-label');

  if (r.mode === 'challenge') {
    titre.textContent = r.nouveauRecord ? 'Nouveau record !' : 'Fin du Challenge';
    sousTitre.textContent = r.nouveauRecord
      ? 'Ta meilleure série est sauvegardée.'
      : `Ton record reste de ${r.record} bonne${r.record > 1 ? 's' : ''} réponse${r.record > 1 ? 's' : ''} d'affilée.`;
    score.textContent = r.bonnes;
    scoreLabel.textContent = r.bonnes > 1 ? 'fleurs d\'affilée' : 'fleur d\'affilée';
  } else {
    const taux = r.bonnes / r.total;
    titre.textContent = r.sansVie ? 'Plus de vies !' : taux === 1 ? 'Sans faute !' : taux >= 0.7 ? 'Belle cueillette !' : 'Partie terminée';
    sousTitre.textContent = `Mode ${r.titreMode}`;
    score.textContent = r.bonnes;
    scoreLabel.textContent = `/ ${r.total}`;
  }

  animerRaffiResultats(r);
  document.getElementById('resultats-bonnes').textContent = r.bonnes;
  document.getElementById('resultats-mauvaises').textContent = r.mauvaises;
  document.getElementById('resultats-points').textContent = `+${r.points}`;

  // Messages de progression : nouveau niveau, fleurs maîtrisées
  const messages = [];
  if (r.nouveauNiveau) {
    messages.push(`<p class="message message--niveau">${icone('pousse')}<span>Nouveau niveau atteint : <strong>${echapper(r.nouveauNiveau)}</strong></span></p>`);
  }
  // Îles ouvertes grâce au nouveau niveau
  ILES.filter((ile) => ile.niveauRequis > r.niveauDepart && ile.niveauRequis <= r.niveauFin)
    .forEach((ile) => {
      messages.push(`<p class="message message--ile">${icone('globe')}<span>Nouvelle île ouverte sur la carte : <strong>${echapper(ile.nom)}</strong></span></p>`);
    });
  if (r.maitrisees.length) {
    const noms = r.maitrisees.map((f) => echapper(f.nom)).join(', ');
    messages.push(`<p class="message">${icone('etoile')}<span>Fleur${r.maitrisees.length > 1 ? 's' : ''} maîtrisée${r.maitrisees.length > 1 ? 's' : ''} : <strong>${noms}</strong></span></p>`);
  }
  document.getElementById('resultats-messages').innerHTML = messages.join('');

  // Liste des erreurs, pour mémoriser la bonne réponse
  const blocErreurs = document.getElementById('resultats-erreurs');
  blocErreurs.hidden = r.erreurs.length === 0;
  document.getElementById('resultats-liste-erreurs').innerHTML = r.erreurs
    .map((f) => `<li><strong>${echapper(f.nom)}</strong> <em>${echapper(f.nomLatin)}</em></li>`)
    .join('');

  // Bouton de retour : vers l'île si la partie s'y déroulait, sinon vers la carte
  document.getElementById('btn-retour-texte').textContent = r.biome ? 'Retour à l\'île' : 'Carte';

  allerA('resultats');
}

/**
 * Raffi sur l'écran de résultats.
 * S'il change de stade pendant la partie, on joue la scène d'évolution :
 * l'ancien stade tremble et brille, puis le nouveau apparaît sous une pluie de pétales.
 */
function animerRaffiResultats(r) {
  const zone = document.getElementById('resultats-raffi');
  const texte = document.getElementById('resultats-evolution');
  const avant = stadePour(r.niveauDepart);
  const apres = stadePour(r.niveauFin);

  clearTimeout(minuteurEvolution);
  zone.classList.remove('raffi--evolution', 'raffi--eclat');

  if (avant === apres) {
    texte.hidden = true;
    placerRaffi(zone, apres);
    const reussie = r.total ? r.bonnes / r.total >= 0.5 : r.bonnes >= 5;
    faireReagir(zone, reussie ? 'joie' : 'tristesse');
    return;
  }

  placerRaffi(zone, avant);
  texte.hidden = false;
  texte.textContent = 'Raffi se met à briller...';
  zone.classList.add('raffi--evolution');

  minuteurEvolution = setTimeout(() => {
    zone.classList.remove('raffi--evolution');
    placerRaffi(zone, apres);
    zone.classList.add('raffi--eclat');
    pluieDePetales(zone, 26);
    texte.innerHTML = `Raffi a grandi ! Le voici au stade <strong>${echapper(apres.nom)}</strong>.`;
  }, 2200);
}

/* ---------------------- Crédits ---------------------- */

function remplirCredits() {
  const lignes = [...fleurs]
    .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
    .map((f) => {
      // credit = { auteur, licence, lien } (lien vers la page Wikimedia Commons)
      const { auteur, licence, lien } = f.credit;
      const source = lien
        ? `<a href="${echapper(lien)}" target="_blank" rel="noopener">Voir la source</a>`
        : 'Illustration Raflesia';
      return `<tr><td>${echapper(f.nom)}</td><td>${echapper(auteur)}</td><td>${echapper(licence)}</td><td>${source}</td></tr>`;
    });
  document.getElementById('liste-credits').innerHTML = lignes.join('');
}

/* ---------------------- Démarrage ---------------------- */

async function demarrer() {
  hydraterIcones();

  try {
    fleurs = await chargerFleurs();
  } catch {
    document.getElementById('erreur-chargement').hidden = false;
    return;
  }

  initJeu(fleurs, { allerA, afficherResultats });
  initEncyclopedie(fleurs);
  initCarte(fleurs, { allerA, choisirMode, ouvrirCarnet, nombreAReviser });
  remplirCredits();
  mettreAJourStats();

  // Cartes de mode
  document.querySelectorAll('[data-mode]').forEach((carte) => {
    carte.addEventListener('click', () => choisirMode(carte.dataset.mode));
  });

  // Tous les boutons de navigation simple (Accueil, Crédits...)
  document.querySelectorAll('[data-aller]').forEach((bouton) => {
    bouton.addEventListener('click', () => allerA(bouton.dataset.aller));
  });

  document.getElementById('btn-rejouer').addEventListener('click', () => {
    if (dernierMode === 'revision' && nombreAReviser(dernierBiome) === 0) choisirMode('revision', dernierBiome);
    else lancer(dernierMode, dernierBiome);
  });
  document.getElementById('btn-retour-resultats').addEventListener('click', () => {
    allerA(dernierBiome ? 'ile' : 'accueil');
  });
  document.getElementById('btn-reinitialiser').addEventListener('click', reinitialiser);

  document.body.classList.add('pret');
}

demarrer();
