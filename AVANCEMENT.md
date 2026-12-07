# Avancement du projet

> Mémoire du projet, tenue à jour par Claude — avant chaque Pull Request et à la
> fin de chaque étape importante.

**Nom :** Pilotage de la feuille de route du service gestion
**Objectif en une phrase :** faire vivre la feuille de route de transformation du
service gestion (briques, actions, priorités, frise) pour la mise à jour
hebdomadaire de Louba et le point mensuel Louba / Matthieu.

## Architecture validée

- **Interface** : page web simple (HTML + CSS + JavaScript) dans `prototype/`,
  avec le design system ID.Quation.
- **Hébergement** : serveur PHP d'ID.Quation (géré par Matthieu).
- **Données** (étape 2) : base MySQL + petite API PHP ; connexion par e-mail et
  mot de passe. Matthieu et Louba en modification ; Stéphanie plus tard en lecture.
- **Démo en ligne (page privée claude.ai)** : https://claude.ai/artifact/JXtFFXRvdFYF7HxeKfTjsS

## ✅ Fait

### Version 2 — plus simple (07/12/2026)
Retour de Matthieu sur la V1 : « usine à gaz », les notions de briques et de
chantiers à venir n'étaient pas claires. On repart d'un plan d'action à suivre
de près.

- **Le plan d'action** : le cap du service en une ligne, puis les projets
  **en route**, chacun avec ses actions sur une ligne : action, qui, pour le,
  état (changé en un clic), dernière nouvelle. Une action en retard ressort en
  rouge. Filtre « Qui ? » et case « Masquer les actions faites ».
- **Nouvelles** : une phrase datée et signée par action (« où on en est »).
  Leur suite forme l'historique de l'action.
- **Au parking** : les projets prévus pour plus tard (notes de frais,
  procédures de Stéphanie, outils). Un clic pour les mettre en route.
  Les projets terminés passent en « Arrivés ».
- **Le suivi** (point hebdo de Louba, point mensuel avec Matthieu) :
  4 compteurs (en retard, bloquées, à faire sous 15 jours, faites depuis le
  dernier point), « À regarder ensemble », « Ce qui a bougé depuis le dernier
  point », bouton « Point fait aujourd'hui ».
- Supprimé par rapport à la V1 : briques, priorités, glisser-déposer, frise,
  page Responsables (on ajoute une personne directement depuis une action).
- Fenêtres toujours lisibles, même si l'appareil est en mode sombre.
- Fenêtres de question intégrées à la page (claude.ai bloque `confirm`/`prompt`).

### Fichiers
- `prototype/index.html` : structure et fenêtres de saisie.
- `prototype/app.js` : écrans et interactions.
- `prototype/donnees.js` : couche de données (démo, navigateur). **Seul fichier à
  remplacer pour passer au serveur PHP.**
- `prototype/donnees-depart.js` : données de départ (4 projets en route,
  3 au parking, 18 actions).
- `prototype/style.css` : styles propres à l'outil.

## 🔄 En cours

- Test de la version 2 par Matthieu et Louba.

## 📋 Reste à faire

1. **Étape 2 — Serveur PHP + MySQL** : tables, données de départ, API PHP,
   journal enregistré côté serveur, connexion par mot de passe, rôles éditeur /
   lecteur. Infos à récupérer : version de PHP, base MySQL ou MariaDB, dossier
   de dépôt sur le serveur.
2. **Étape 3 — Mise en ligne** sur le serveur PHP et test avec Louba.
3. Plus tard : compte en lecture pour Stéphanie.

Hors périmètre : indicateurs chiffrés, notifications, pièces jointes,
application mobile.

---

## Socle STARTER ID.Quation (déjà en place)

Design system (`design-system/`), charte officielle (`docs/`), logos, vidéos et
mascotte Aply (`assets/`), règles de marque dans `CLAUDE.md`.
