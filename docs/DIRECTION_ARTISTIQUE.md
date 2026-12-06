# Raflesia : note de direction artistique

Version 1, à valider avant toute génération 3D.

## 1. L'intention

Raflesia passe d'un quiz à un **jeu d'expédition botanique**. Le joueur voyage d'île en île à
travers les grands milieux naturels du monde, accompagné de **Raffi**, une petite Rafflesia
vivante qui grandit avec lui. Chaque bonne réponse fait progresser l'expédition et fait pousser
Raffi.

Deux piliers :

- **Le compagnon (Raffi)** : il rend la progression visible et donne une émotion au jeu.
- **La carte d'expédition** : les fleurs sont rangées par milieu d'origine, et monter de niveau
  débloque de nouvelles îles.

## 2. Le style : la figurine

Tout l'univers est traité comme une **collection de figurines** posées sur un bureau
d'exploratrice : formes rondes et trapues, proportions mignonnes (grosse tête, petit corps),
surfaces mates façon vinyle ou argile peinte, couleurs franches. Pas de réalisme : les vraies
photos de fleurs restent dans le quiz, l'univers autour est en figurines.

Mots-clés communs à toutes les générations Meshy, pour garder la cohérence :

> cute chibi collectible vinyl figurine, soft rounded shapes, matte painted clay texture,
> pastel and warm colors, stylized, toy-like, clean silhouette

**Palette** : on garde celle de la charte comme base. Elle convient très bien aux figurines.

| Couleur | Rôle dans l'univers |
|---|---|
| Icy Blue `#AADCF2` | ciel, océan de la carte, fonds |
| Olive `#767B39` | végétation, textes, contours |
| Amber Honey `#EAA624` | lumière, récompenses, cœur de Raffi |
| Lobster Pink `#C85555` | pétales de Raffi, vies, erreurs |
| Parchment `#F4F3EE` | carnet, cartes, taches des pétales |

**Polices** : Matcha Cih (titres) et Super Mindset (éléments ludiques), inchangées.

## 3. Raffi, la mascotte

Une Rafflesia en version figurine : un corps rond en forme de bouton floral, une collerette de
5 pétales rouge homard tachetés de crème, de grands yeux brillants, deux petites feuilles en
guise de bras et des racines en guise de pieds.

**5 stades d'évolution**, calés sur les 7 niveaux existants :

| Stade | Apparence | Niveaux |
|---|---|---|
| 1. Graine | une graine ronde avec deux yeux et une petite feuille sur la tête | Graine |
| 2. Pousse | une tige courte avec deux feuilles-bras | Pousse |
| 3. Bourgeon | bouton rouge fermé, pétales encore repliés | Bourgeon |
| 4. Éclose | les 5 pétales ouverts, le visage au centre | Fleur éclose, Herboriste |
| 5. Rafflesia royale | grande fleur épanouie, chapeau d'exploratrice et sacoche | Botaniste, Explorateur de la Rafflesia |

**Réactions** : animées dans le code (rebond, balancement, petite rotation, pluie de pétales sur
une bonne réponse, léger affaissement sur une erreur). On évite ainsi de payer un modèle par
expression, et c'est simple à expliquer à l'oral. Le passage d'un stade à l'autre devient une
scène d'évolution sur l'écran de résultats.

## 4. La carte d'expédition : 6 îles

Chaque fleur reçoit un champ `biome` dans `fleurs.json`. Chaque île est une **île flottante
miniature** (un diorama) dans le même style figurine.

| Île | Milieu | Exemples de fleurs | Débloquée au niveau |
|---|---|---|---|
| Le Bocage | prairies et haies d'Europe | coquelicot, bleuet, marguerite, aubépine | Graine (île de départ) |
| La Garrigue | bassin méditerranéen | lavande, iris, anémone, nigelle | Graine |
| Les Cimes | montagnes et alpages | edelweiss, gentiane, crocus, pavot bleu | Pousse |
| Le Jardin d'Orient | Asie tempérée | pivoine, cerisier du Japon, camélia, glycine | Bourgeon |
| Les Nouveaux Mondes | Amériques | tournesol, dahlia, passiflore, orchidée singe | Fleur éclose |
| La Jungle de Sumatra | tropiques d'Asie et d'Afrique | Rafflesia, arum titan, protéa, strelitzia | Herboriste |

La répartition exacte des 100 fleurs sera faite à partir de leur champ `origine`.

## 5. Les écrans

- **Accueil = la carte** : océan et ciel Icy Blue, les 6 îles posées sur la carte (verrouillées
  en grisé), Raffi en 3D dans un coin avec la barre de progression.
- **Une île** : son diorama en 3D que l'on peut faire tourner, la liste de ses fleurs
  découvertes, et les modes de jeu limités à cette île.
- **Les modes** : Observation, Recherche, Révision et Challenge restent identiques dans leur
  logique, jouables sur une île ou sur le monde entier.
- **L'Encyclopédie** devient le **carnet d'expédition**, avec des pages par île.
- **Le jeu** : Raffi à côté de la question, qui réagit à chaque réponse.
- **Les résultats** : Raffi fait la fête, avec l'animation d'évolution s'il change de stade.

## 6. Choix techniques

- Affichage 3D avec **`<model-viewer>`**, composant web chargé par une seule balise
  `<script>` : pas de framework ni de compilation, compatible GitHub Pages.
- Modèles au format **GLB**, allégés (environ 10 000 triangles, textures de 1 024 px) pour
  rester rapides, y compris sur téléphone.
- Pour chaque modèle, une **image de remplacement** (le rendu fourni par Meshy) s'affiche
  pendant le chargement, ou à la place de la 3D si l'appareil est trop lent.
- Sur la carte, les îles s'affichent en **images** (rendus des modèles 3D) pour rester légères ;
  la vraie 3D n'apparaît qu'en entrant sur une île.

## 7. Éléments à générer et coût estimé

Estimation de l'outil Meshy (simulation sans dépense) : **30 crédits par modèle texturé**
(20 pour la forme, 10 pour la texture). Les autres coûts (allègement, images de concept)
seront vérifiés sur la grille tarifaire de Meshy avant d'être engagés.

| Lot | Contenu | Modèles | Crédits estimés |
|---|---|---|---|
| 1. Raffi | les 5 stades | 5 | environ 150 |
| 2. Les îles | les 6 dioramas | 6 | environ 180 |
| 3. Décor (facultatif) | coffre, longue-vue, carnet, montgolfière... | 4 à 6 | environ 120 à 180 |
| **Total** | | **11 à 17** | **environ 330 à 510** |

**Méthode** : on commence par **Raffi, stade 4 (Éclose)**, le plus représentatif. On le valide
ensemble avant de générer les autres stades et les îles, pour ne pas dépenser de crédits sur un
style qui ne te plairait pas.

## 8. Prérequis

- Se connecter à Meshy depuis cette session (une validation dans ton navigateur).
- Autoriser l'accès réseau aux serveurs de Meshy pour l'environnement de développement.
