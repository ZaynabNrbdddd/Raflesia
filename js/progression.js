/* =========================================================
   progression.js
   Points, niveaux, fleurs maîtrisées, erreurs à réviser et
   record du mode Challenge. Tout est sauvegardé dans localStorage.
   ========================================================= */

const CLE_STOCKAGE = 'raflesia-progression';

export const BONNES_REPONSES_POUR_MAITRISER = 3;

// Niveaux à thème botanique, du plus bas au plus haut
export const NIVEAUX = [
  { nom: 'Graine', seuil: 0 },
  { nom: 'Pousse', seuil: 150 },
  { nom: 'Bourgeon', seuil: 400 },
  { nom: 'Fleur éclose', seuil: 800 },
  { nom: 'Herboriste', seuil: 1400 },
  { nom: 'Botaniste', seuil: 2200 },
  { nom: 'Explorateur de la Rafflesia', seuil: 3500 }
];

// Points : une base, plus un bonus selon la difficulté de la fleur
const POINTS_BASE = 10;
const BONUS_DIFFICULTE = { 1: 0, 2: 5, 3: 10 };

/** Structure vide utilisée au premier lancement ou après réinitialisation. */
function etatInitial() {
  return {
    points: 0,
    recordChallenge: 0,
    // Pour chaque fleur : { bonnes, erreurs, vue }
    fleurs: {},
    // Identifiants des fleurs ratées, à proposer en mode Révision
    aReviser: []
  };
}

let etat = charger();

/** Lit la sauvegarde ; en cas de données absentes ou corrompues, repart de zéro. */
function charger() {
  try {
    const brut = localStorage.getItem(CLE_STOCKAGE);
    if (!brut) return etatInitial();
    return { ...etatInitial(), ...JSON.parse(brut) };
  } catch {
    return etatInitial();
  }
}

function sauvegarder() {
  try {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(etat));
  } catch {
    // Stockage indisponible (navigation privée stricte) : le jeu continue sans sauvegarde
  }
}

function statsFleur(id) {
  if (!etat.fleurs[id]) etat.fleurs[id] = { bonnes: 0, erreurs: 0, vue: false };
  return etat.fleurs[id];
}

/** Points rapportés par une fleur selon sa difficulté (1 à 3). */
export function pointsPour(fleur) {
  return POINTS_BASE + (BONUS_DIFFICULTE[fleur.difficulte] ?? 0);
}

/**
 * Enregistre une réponse et renvoie un bilan :
 * points gagnés et indicateur "vient d'être maîtrisée".
 */
export function enregistrerReponse(fleur, estCorrecte) {
  const stats = statsFleur(fleur.id);
  stats.vue = true; // la fleur est désormais "rencontrée" (débloquée dans l'encyclopédie)

  let pointsGagnes = 0;
  let nouvelleMaitrise = false;

  if (estCorrecte) {
    const avant = stats.bonnes;
    stats.bonnes++;
    pointsGagnes = pointsPour(fleur);
    etat.points += pointsGagnes;
    nouvelleMaitrise = avant < BONNES_REPONSES_POUR_MAITRISER && stats.bonnes === BONNES_REPONSES_POUR_MAITRISER;
    // Une bonne réponse retire la fleur de la liste à réviser
    etat.aReviser = etat.aReviser.filter((id) => id !== fleur.id);
  } else {
    stats.erreurs++;
    if (!etat.aReviser.includes(fleur.id)) etat.aReviser.push(fleur.id);
  }

  sauvegarder();
  return { pointsGagnes, nouvelleMaitrise };
}

/** Enregistre un score de Challenge ; renvoie true si c'est un nouveau record. */
export function enregistrerChallenge(serie) {
  if (serie > etat.recordChallenge) {
    etat.recordChallenge = serie;
    sauvegarder();
    return true;
  }
  return false;
}

/* ---------- Lecture de la progression ---------- */

export const getPoints = () => etat.points;
export const getRecordChallenge = () => etat.recordChallenge;
export const getIdsAReviser = () => [...etat.aReviser];

export function estDecouverte(id) {
  return Boolean(etat.fleurs[id]?.vue);
}

export function bonnesReponses(id) {
  return etat.fleurs[id]?.bonnes ?? 0;
}

export function estMaitrisee(id) {
  return bonnesReponses(id) >= BONNES_REPONSES_POUR_MAITRISER;
}

export function nombreMaitrisees() {
  return Object.values(etat.fleurs).filter((s) => s.bonnes >= BONNES_REPONSES_POUR_MAITRISER).length;
}

/**
 * Calcule le niveau correspondant à un nombre de points,
 * ainsi que la progression (0 à 1) vers le niveau suivant.
 */
export function niveauPour(points = etat.points) {
  let index = 0;
  NIVEAUX.forEach((niveau, i) => {
    if (points >= niveau.seuil) index = i;
  });
  const actuel = NIVEAUX[index];
  const suivant = NIVEAUX[index + 1] ?? null;
  const ratio = suivant ? (points - actuel.seuil) / (suivant.seuil - actuel.seuil) : 1;
  return { index, actuel, suivant, ratio };
}

/** Efface toute la progression. */
export function reinitialiser() {
  etat = etatInitial();
  sauvegarder();
}
