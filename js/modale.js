/* =========================================================
   modale.js
   Fenêtre modale personnalisée, basée sur l'élément <dialog>.
   Sert à la fiche détaillée d'une fleur et aux confirmations
   (remplace alert() et confirm(), qui ne sont pas utilisés).
   ========================================================= */

import { icone, hydraterIcones } from './icones.js';

const dialogue = document.getElementById('modale');
const contenu = document.getElementById('modale-contenu');

// Clic sur le fond sombre (en dehors du contenu) : on ferme
dialogue.addEventListener('click', (e) => {
  if (e.target === dialogue) fermerModale();
});

/** Ouvre la modale avec le HTML fourni et renvoie le conteneur. */
export function ouvrirModale(html, variante = '') {
  contenu.className = `modale__contenu carte-feston ${variante}`;
  contenu.innerHTML = `
    <button class="bouton-icone modale__fermer" aria-label="Fermer">${icone('fermer')}</button>
    ${html}`;
  contenu.querySelector('.modale__fermer').addEventListener('click', fermerModale);
  hydraterIcones(contenu);
  if (!dialogue.open) dialogue.showModal();
  return contenu;
}

export function fermerModale() {
  if (dialogue.open) dialogue.close();
}

/**
 * Demande une confirmation. Renvoie une promesse :
 * true si l'utilisateur confirme, false sinon (bouton Annuler, Échap, clic dehors).
 */
export function demanderConfirmation({ titre, message, texteConfirmer = 'Confirmer' }) {
  return new Promise((resoudre) => {
    const zone = ouvrirModale(`
      <div class="confirmation">
        <span class="confirmation__icone">${icone('attention')}</span>
        <h3>${titre}</h3>
        <p>${message}</p>
        <div class="confirmation__actions">
          <button class="bouton bouton--secondaire" data-choix="non">Annuler</button>
          <button class="bouton bouton--danger" data-choix="oui">${texteConfirmer}</button>
        </div>
      </div>`, 'modale__contenu--etroit');

    let choix = false;
    zone.querySelector('[data-choix="oui"]').addEventListener('click', () => { choix = true; fermerModale(); });
    zone.querySelector('[data-choix="non"]').addEventListener('click', fermerModale);
    zone.querySelector('[data-choix="non"]').focus();

    // L'événement "close" couvre toutes les façons de fermer la fenêtre
    dialogue.addEventListener('close', () => resoudre(choix), { once: true });
  });
}
