// Couche de données — MODE DÉMO (enregistrement dans le navigateur).
// Pour passer au serveur PHP, seul ce fichier sera remplacé : l'interface
// n'appelle que les fonctions de `Donnees`, qui renvoient toutes une promesse.

(function () {
  const CLE = "idq-plan-action-gestion-v2";
  const CLE_UTILISATEUR = "idq-plan-action-utilisateur";

  let etat = null;

  const copie = (o) => JSON.parse(JSON.stringify(o));
  const nouvelId = (p) => p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const maintenant = () => new Date().toISOString();
  const ok = (v) => Promise.resolve(v === undefined ? undefined : copie(v));

  function enregistrer() {
    try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* navigateur privé */ }
  }
  function utilisateur() {
    let nom = null;
    try { nom = localStorage.getItem(CLE_UTILISATEUR); } catch (e) {}
    return etat.utilisateurs.includes(nom) ? nom : etat.utilisateurs[0];
  }
  function noter(entree) {
    etat.journal.unshift({ id: nouvelId("j"), date: maintenant(), auteur: utilisateur(), ...entree });
  }

  window.Donnees = {
    mode: "demo",

    charger() {
      let brut = null;
      try { brut = localStorage.getItem(CLE); } catch (e) {}
      etat = brut ? JSON.parse(brut) : copie(window.DONNEES_DEPART);
      enregistrer();
      return ok(etat);
    },
    lire: () => copie(etat),

    utilisateurCourant: () => utilisateur(),
    changerUtilisateur(nom) {
      try { localStorage.setItem(CLE_UTILISATEUR, nom); } catch (e) {}
      return ok();
    },

    majObjectif({ ambition, objectif }) {
      Object.assign(etat.objectif, { ambition, objectif });
      enregistrer();
      return ok(etat.objectif);
    },

    // --- Projets ---
    creerProjet(champs) {
      const projet = {
        id: nouvelId("j"), ordre: Math.max(0, ...etat.projets.map((p) => p.ordre)) + 1,
        nom: "", objectif: "", etat: "parking", ...champs,
      };
      etat.projets.push(projet);
      noter({ type: "projet", projetId: projet.id, texte: projet.nom, apres: projet.etat });
      enregistrer();
      return ok(projet);
    },
    majProjet(id, champs) {
      const projet = etat.projets.find((p) => p.id === id);
      if (!projet) return Promise.reject(new Error("Projet introuvable"));
      if (champs.etat && champs.etat !== projet.etat) {
        noter({ type: "projet", projetId: id, texte: champs.nom ?? projet.nom, avant: projet.etat, apres: champs.etat });
      }
      Object.assign(projet, champs);
      enregistrer();
      return ok(projet);
    },
    supprimerProjet(id) {
      etat.projets = etat.projets.filter((p) => p.id !== id);
      etat.actions = etat.actions.filter((a) => a.projetId !== id);
      enregistrer();
      return ok();
    },

    // --- Actions ---
    creerAction(projetId, champs) {
      const action = {
        id: nouvelId("a"), projetId, ordre: Math.max(0, ...etat.actions.map((a) => a.ordre)) + 1,
        intitule: "", qui: [], echeance: null, etat: "a-faire", nouvelles: [], ...champs,
      };
      etat.actions.push(action);
      noter({ type: "creation", actionId: action.id, texte: action.intitule });
      enregistrer();
      return ok(action);
    },
    majAction(id, champs) {
      const action = etat.actions.find((a) => a.id === id);
      if (!action) return Promise.reject(new Error("Action introuvable"));
      for (const champ of ["etat", "echeance"]) {
        if (champ in champs && champs[champ] !== action[champ]) {
          noter({ type: champ, actionId: id, texte: action.intitule, avant: action[champ], apres: champs[champ] });
        }
      }
      Object.assign(action, champs);
      enregistrer();
      return ok(action);
    },
    ajouterNouvelle(id, texte) {
      const action = etat.actions.find((a) => a.id === id);
      const propre = (texte || "").trim();
      if (!action || !propre) return ok();
      const nouvelle = { date: maintenant(), auteur: utilisateur(), texte: propre };
      action.nouvelles.unshift(nouvelle);
      noter({ type: "nouvelle", actionId: id, texte: propre });
      enregistrer();
      return ok(nouvelle);
    },
    supprimerAction(id) {
      const action = etat.actions.find((a) => a.id === id);
      if (!action) return ok();
      etat.actions = etat.actions.filter((a) => a.id !== id);
      noter({ type: "suppression", texte: action.intitule });
      enregistrer();
      return ok();
    },

    // --- Personnes ---
    ajouterPersonne(nom) {
      const propre = (nom || "").trim();
      if (!propre) return Promise.reject(new Error("Nom vide"));
      const existante = etat.personnes.find((p) => p.nom.toLowerCase() === propre.toLowerCase());
      if (existante) return ok(existante);
      const personne = { id: nouvelId("p"), nom: propre };
      etat.personnes.push(personne);
      enregistrer();
      return ok(personne);
    },

    // --- Points de suivi ---
    pointFait() {
      etat.dernierPoint = { date: maintenant(), par: utilisateur() };
      enregistrer();
      return ok(etat.dernierPoint);
    },

    reinitialiser() {
      etat = copie(window.DONNEES_DEPART);
      enregistrer();
      return ok(etat);
    },
  };
})();
