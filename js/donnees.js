/* =========================================================
   donnees.js
   Chargement du fichier JSON et fonctions utilitaires
   de tirage au hasard.
   ========================================================= */

const CHEMIN_DONNEES = 'data/fleurs.json'; // chemin relatif : marche aussi sur GitHub Pages

/**
 * Charge la liste des fleurs avec fetch.
 * Lève une erreur si le fichier est introuvable (ex : page ouverte sans serveur).
 */
export async function chargerFleurs() {
  const reponse = await fetch(CHEMIN_DONNEES);
  if (!reponse.ok) {
    throw new Error(`Chargement impossible (${reponse.status})`);
  }
  const donnees = await reponse.json();
  return donnees.fleurs;
}

/**
 * Mélange de Fisher-Yates : renvoie une copie mélangée du tableau,
 * chaque ordre ayant la même probabilité.
 */
export function melanger(tableau) {
  const copie = [...tableau];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

/**
 * Tire "nombre" éléments au hasard, sans doublon,
 * en excluant éventuellement certains identifiants.
 */
export function tirerAuHasard(liste, nombre, idsExclus = []) {
  const candidats = liste.filter((f) => !idsExclus.includes(f.id));
  return melanger(candidats).slice(0, nombre);
}

/** Liste triée des valeurs distinctes d'un champ (pour les filtres). */
export function valeursDistinctes(fleurs, champ) {
  const ensemble = new Set();
  fleurs.forEach((f) => {
    const valeur = f[champ];
    // Le champ peut être un texte ou un tableau (ex : saison)
    (Array.isArray(valeur) ? valeur : [valeur]).forEach((v) => ensemble.add(v));
  });
  return [...ensemble].sort((a, b) => a.localeCompare(b, 'fr'));
}

/** Échappe le texte avant de l'insérer dans du HTML. */
export function echapper(texte) {
  return String(texte)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
