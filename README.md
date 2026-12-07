# Raflesia, exploration botanique

Raflesia est une application web d'apprentissage des fleurs par le jeu. On y apprend à reconnaître
100 fleurs, communes ou remarquables, grâce à des quiz visuels, un mode de révision ciblée, un
défi de série et une encyclopédie qui se débloque au fil des parties.

Le nom vient de la *Rafflesia arnoldii*, la plus grande fleur du monde, qui sert aussi d'emblème
à l'application.

> Projet réalisé dans le cadre du BTS SIO, option SLAM, pour le portfolio.

---

## Sommaire

1. [Fonctionnalités](#fonctionnalités)
2. [Technologies](#technologies)
3. [Lancer le projet en local](#lancer-le-projet-en-local)
4. [Structure des fichiers](#structure-des-fichiers)
5. [Fonctionnement technique](#fonctionnement-technique)
6. [Compétences mobilisées](#compétences-mobilisées)
7. [Pistes d'amélioration](#pistes-damélioration)
8. [Crédits](#crédits)

---

## Fonctionnalités

### L'univers : une expédition botanique
- **Raffi**, la mascotte : une petite Rafflesia en 3D qui grandit avec le joueur, en 5 stades
  (Graine, Pousse, Bourgeon, Éclose, Rafflesia royale) calés sur les 7 niveaux.
- **La carte** : l'accueil est une carte où flottent 6 îles, une par grand milieu naturel
  (Le Bocage, La Garrigue, Les Cimes, Le Jardin d'Orient, Les Nouveaux Mondes, La Jungle de
  Sumatra). Chaque fleur appartient à une île (champ `biome`). Les îles s'ouvrent en montant de
  niveau ; une île fermée reste grisée.
- **Une île** : son diorama 3D que l'on fait tourner à la souris ou au doigt, ses fleurs, et les
  modes de jeu limités à cette île.
- **En jeu**, Raffi réagit à chaque réponse (rebond et pluie de pétales, ou il s'affaisse).
- **Aux résultats**, Raffi fait la fête ; s'il change de stade, une scène d'évolution se joue.

Note de direction artistique complète : `docs/DIRECTION_ARTISTIQUE.md`.

### Écran d'accueil
- Barre de statistiques : niveau actuel avec jauge de progression, nombre de fleurs maîtrisées,
  points, record du mode Challenge.
- Raffi au stade actuel, la carte des îles, puis les 5 modes « monde entier » (toutes les îles
  ouvertes) présentés comme des étiquettes d'herbier.

### Les 5 modes

| Mode | Principe |
|---|---|
| **Observation** | Une photo s'affiche, il faut choisir le bon nom parmi 4 propositions. |
| **Recherche** | Un nom s'affiche, il faut retrouver la bonne photo parmi 4. |
| **Révision** | Ne propose que les fleurs sur lesquelles le joueur s'est trompé. Un message adapté s'affiche s'il n'y en a aucune. |
| **Challenge** | Questions en continu, la partie s'arrête à la première erreur. Le meilleur score est sauvegardé. |
| **Carnet d'expédition** | Une page par île (onglets), avec recherche par nom, filtres par famille et par saison, et fiche détaillée au clic. Les fleurs jamais rencontrées restent verrouillées (grisées). |

### Règles de jeu
- 10 questions par partie (sauf Challenge, illimité).
- 3 vies représentées par des cœurs en SVG ; la partie s'arrête si elles sont toutes perdues.
- Retour immédiat après chaque réponse : la bonne réponse est toujours mise en évidence,
  accompagnée d'une anecdote sur la fleur.
- Les 3 mauvaises propositions (distracteurs) sont tirées au hasard, sans doublon.
- Raccourcis clavier : touches 1 à 4 pour répondre, Entrée pour continuer.

### Progression
- **Points** : 10 points par bonne réponse, plus un bonus selon la difficulté de la fleur
  (+0, +5 ou +10).
- **Maîtrise** : une fleur est maîtrisée après 3 bonnes réponses (3 pastilles sur sa fiche).
- **Niveaux** : Graine (0), Pousse (150), Bourgeon (400), Fleur éclose (800), Herboriste (1400),
  Botaniste (2200), Explorateur de la Rafflesia (3500).
- **Révision** : chaque erreur ajoute la fleur à la liste à réviser ; une bonne réponse l'en retire.
- **Sauvegarde** automatique dans le navigateur (`localStorage`).
- **Réinitialisation** possible, avec une fenêtre de confirmation personnalisée.

### Écran de résultats
Score, nombre de bonnes et mauvaises réponses, points gagnés, nouveau niveau ou nouvelles fleurs
maîtrisées, liste des fleurs à revoir, boutons Rejouer et Accueil.

### Accessibilité et confort
- Navigation complète au clavier, focus visible, libellés ARIA sur les boutons à icône.
- Respect du réglage système « réduire les animations ».
- Mise en page responsive : pensée pour l'ordinateur, utilisable sur téléphone.
- Si une photo est absente, une illustration SVG de remplacement s'affiche : jamais d'image cassée.

---

## Technologies

| Technologie | Utilisation |
|---|---|
| **HTML5** | Structure sémantique des écrans (`section`, `header`, `nav`, `dialog`). |
| **CSS3** | Variables, Grid, Flexbox, animations, `radial-gradient` pour les bords festonnés, media queries. |
| **JavaScript (ES2020, vanilla)** | Logique du jeu, découpée en modules ES (`import` / `export`). |
| **JSON** | Données des 100 fleurs, chargées avec `fetch`. |
| **localStorage** | Sauvegarde de la progression du joueur. |
| **SVG inline** | Toutes les icônes et illustrations, dessinées à la main. |
| **model-viewer** | Composant web de Google qui affiche les modèles 3D (GLB). Une seule balise `<script>`, sans compilation. |
| **Meshy** | Outil de génération 3D utilisé pour créer Raffi et les îles (modèles allégés, textures 1 024 px). |

Aucun framework et aucune étape de compilation : le projet s'ouvre tel quel. Seul `model-viewer`
est chargé depuis un CDN ; s'il est indisponible, une image de chaque modèle s'affiche à la place.

---

## Lancer le projet en local

Le navigateur bloque `fetch` lorsqu'on ouvre `index.html` directement depuis l'explorateur de
fichiers (protocole `file://`). Il faut donc passer par un petit serveur local.

**Avec VS Code (recommandé)**
1. Installer l'extension **Live Server**.
2. Ouvrir le dossier `raflesia` dans VS Code.
3. Clic droit sur `index.html` puis **Open with Live Server**.

**Sans VS Code**, depuis le dossier du projet :

```bash
python -m http.server 5500
```

puis ouvrir `http://localhost:5500`.

**Photos des fleurs** : si `assets/fleurs/` est incomplet, lancer une fois depuis le dossier du projet
`powershell -ExecutionPolicy Bypass -File outils\telecharger-images.ps1` (Windows) ou
`bash outils/telecharger-images.sh` (macOS / Linux). Voir `IMAGES_A_AJOUTER.md`.

**Mise en ligne sur GitHub Pages** : tous les chemins sont relatifs, il suffit de pousser le dossier
sur un dépôt GitHub puis d'activer Pages (Settings > Pages > branche `main`, dossier racine).

### Polices
Les polices de la charte graphique se placent dans `assets/fonts/` avec ces noms :

- `MatchaCih.otf` (ou `.ttf`) pour les titres ;
- `SuperMindset.otf` (ou `.ttf`) pour les éléments ludiques.

Si elles sont absentes, l'application utilise automatiquement des polices proches chargées depuis
Google Fonts (Fraunces et Fredoka).

---

## Structure des fichiers

```
raflesia/
├── index.html              Page unique contenant les écrans et la modale
├── css/
│   └── style.css           Charte graphique, composants, responsive
├── js/
│   ├── app.js              Point d'entrée : chargement, navigation, accueil, résultats, crédits
│   ├── donnees.js          Chargement du JSON, mélange, tirage sans doublon
│   ├── jeu.js              Moteur de quiz commun aux 4 modes de jeu
│   ├── progression.js      Points, niveaux, maîtrise, révision, record (localStorage)
│   ├── univers.js          Les îles, les stades de Raffi, l'affichage 3D et les réactions
│   ├── carte.js            Accueil en carte d'expédition et écran d'une île
│   ├── encyclopedie.js     Carnet d'expédition : pages par île, recherche, filtres, fiches
│   ├── modale.js           Fenêtre modale et confirmation personnalisée
│   └── icones.js           Icônes SVG et illustration de remplacement
├── data/
│   └── fleurs.json         Les 100 fleurs
├── assets/
│   ├── fleurs/             Une photo par fleur, nommée par son identifiant (rose.jpg...)
│   ├── 3d/                 Raffi (5 stades) et les 6 îles : modèle .glb + image .webp
│   ├── fonts/              Polices Matcha Cih et Super Mindset
│   └── favicon.svg
├── outils/
│   ├── telecharger-images.ps1   Télécharge les photos depuis Wikimedia Commons (Windows)
│   └── telecharger-images.sh    Même script pour macOS / Linux
├── docs/
│   └── DIRECTION_ARTISTIQUE.md  Note de direction artistique de l'univers
├── IMAGES_A_AJOUTER.md     Photos restant à télécharger (supprimé une fois complet)
├── README.md
└── .gitignore
```

### Format d'une fleur dans `fleurs.json`

```json
{
  "id": "rafflesia",
  "nom": "Rafflesia",
  "nomLatin": "Rafflesia arnoldii",
  "famille": "Rafflésiacées",
  "couleurs": ["rouge", "blanc"],
  "origine": "Sumatra et Bornéo",
  "biome": "jungle",
  "saison": ["Hiver", "Printemps", "Été", "Automne"],
  "description": "La plus grande fleur du monde...",
  "anecdote": "Parasite d'une liane, elle dégage une odeur...",
  "difficulte": 3,
  "image": "assets/fleurs/rafflesia.jpg",
  "credit": { "auteur": "...", "licence": "CC BY-SA 4.0", "lien": "https://commons.wikimedia.org/wiki/File:..." }
}
```

---

## Fonctionnement technique

### Navigation sans rechargement
L'application est une page unique. Chaque écran est une `<section class="ecran">` ; la fonction
`allerA()` de `app.js` retire la classe `ecran--actif` de tous les écrans puis l'ajoute à celui
demandé.

### Découpage en modules
Chaque fichier JavaScript a une responsabilité unique et expose ses fonctions avec `export`.
`app.js` est le seul point d'entrée (`<script type="module">`) : il charge les données puis
initialise les autres modules. Le moteur de jeu ne connaît pas l'interface d'accueil : il reçoit
deux fonctions de rappel (`allerA` et `afficherResultats`), ce qui limite les dépendances.

### Moteur de quiz (`jeu.js`)
1. `preparerFile()` construit la liste des fleurs à interroger : toutes les fleurs mélangées, avec
   les fleurs non maîtrisées en priorité ; en Révision, seulement les fleurs ratées.
2. Pour chaque question, `tirerAuHasard()` choisit 3 distracteurs en excluant la bonne réponse,
   puis les 4 propositions sont mélangées (algorithme de Fisher-Yates).
3. `repondre()` enregistre la réponse dans la progression, met à jour vies et score, colore les
   boutons et affiche le panneau de retour.
4. `terminerPartie()` rassemble le bilan et le transmet à l'écran de résultats.

Un seul objet `partie` contient tout l'état de la partie en cours, ce qui le rend facile à suivre.
`demarrerPartie(mode, biome)` reçoit en plus l'île choisie : le « terrain » de la partie est alors
limité aux fleurs de cette île (ou à toutes les îles ouvertes si `biome` vaut `null`), et les
distracteurs sont tirés sur la même île.

### L'univers 3D (`univers.js`, `carte.js`)
- Les îles et les stades de Raffi sont décrits dans deux tableaux (`ILES`, `STADES`) : ajouter
  une île revient à ajouter une ligne.
- `creerModele()` fabrique un `<model-viewer>` contenant une `<img slot="poster">`. Cette image
  s'affiche pendant le chargement ; et si le composant n'est pas chargé, le navigateur ignore la
  balise inconnue et montre simplement l'image : la page ne casse jamais.
- Les réactions de Raffi sont des animations CSS : `faireReagir()` ajoute une classe
  (`raffi--joie`, `raffi--tristesse`) puis la retire pour pouvoir la rejouer. Les pétales sont de
  petits SVG créés en JavaScript et supprimés à la fin de leur animation.
- Sur la carte, les îles sont de simples images (légères) ; la vraie 3D n'apparaît qu'en entrant
  sur une île.

### Sauvegarde (`progression.js`)
Toute la progression tient dans un objet sérialisé en JSON sous la clé `raflesia-progression` :

```js
{ points, recordChallenge, fleurs: { rose: { bonnes, erreurs, vue } }, aReviser: ["iris"] }
```

La lecture est protégée par un `try / catch` : si la sauvegarde est absente ou corrompue,
le joueur repart simplement de zéro, sans plantage.

### Robustesse
- Si `fleurs.json` ne se charge pas, un message explique comment lancer un serveur local.
- Si une image ne se charge pas, l'événement `error` de la balise `<img>` la remplace par une
  illustration SVG générée selon l'identifiant de la fleur.
- Les textes issus des données sont échappés avant insertion dans le HTML (`echapper()`).
- Un clic multiple sur une réponse est ignoré (drapeau `aRepondu`).

---

## Compétences mobilisées

**Concevoir et développer une solution applicative**
- Analyse d'un besoin et découpage en écrans, modes et règles de gestion.
- Architecture modulaire en JavaScript (modules ES, séparation données / logique / affichage).
- Algorithmique : mélange de Fisher-Yates, tirage sans doublon, calcul de niveau par seuils.
- Manipulation du DOM, gestion des événements, délégation d'événements.
- Programmation asynchrone avec `fetch`, `async / await` et les promesses (modale de confirmation).

**Gérer les données**
- Modélisation d'un jeu de données en JSON (100 enregistrements, champs typés).
- Persistance côté client avec `localStorage` et gestion des erreurs de lecture.
- Filtrage et recherche insensible aux accents et à la casse.

**Développer la présence en ligne de l'organisation**
- Respect d'une charte graphique imposée (palette, polices, décors).
- Responsive design, accessibilité (clavier, ARIA, animations réduites).
- Déploiement statique sur GitHub Pages.

**Travailler en mode projet et assurer la maintenance**
- Démarche itérative : structure, données, moteur, modes, progression, finitions.
- Code commenté en français, nommage explicite, documentation (ce README).
- Gestion des droits d'auteur : images sous licences libres, page de crédits.

---

## Pistes d'amélioration

- **Mode multijoueur** ou classement en ligne, avec une API et une base de données (PHP / MySQL).
- **Comptes utilisateurs** pour retrouver sa progression sur plusieurs appareils.
- **Répétition espacée** : reproposer les fleurs à intervalles croissants selon les réussites.
- **Nouveaux modes** : reconnaître une fleur à partir d'une feuille ou d'un détail, quiz sur les
  familles, mode chronométré.
- **Plusieurs photos par fleur** pour éviter de mémoriser une image plutôt que l'espèce.
- **Application installable (PWA)** fonctionnant hors connexion grâce à un service worker.
- **Tests automatisés** des fonctions pures (tirage, calcul des niveaux).
- **Badges** et objectifs quotidiens.

---

## Crédits

- **Photographies** : Wikimedia Commons, sous licences libres (CC0, CC BY, CC BY-SA, domaine
  public). L'auteur et la licence de chaque photo sont indiqués dans l'application, sur chaque
  fiche et dans l'écran « Crédits des images ».
- **Icônes et illustrations** : dessinées en SVG pour Raflesia.
- **Modèles 3D** (Raffi et les îles) : générés avec Meshy pour Raflesia, affichés avec
  model-viewer (Google, licence Apache 2.0).
- **Polices** : Matcha Cih et Super Mindset ; polices de secours Fraunces, Fredoka et Nunito
  (Google Fonts, licence SIL Open Font License).
