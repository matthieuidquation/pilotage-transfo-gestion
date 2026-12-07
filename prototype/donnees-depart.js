// Données de départ du plan d'action du service gestion.
// Chargées au premier lancement (ou après « Réinitialiser la démo »).

window.DONNEES_DEPART = {
  version: 2,

  utilisateurs: ["Matthieu", "Louba"],

  objectif: {
    ambition:
      "Transformer durablement le fonctionnement du service gestion, avec une trajectoire claire pour 2027.",
    objectif:
      "Un service moins absorbé par l'opérationnel, avec des responsabilités claires, des processus clairs et des contrôles proportionnés.",
  },

  personnes: [
    { id: "p-matthieu", nom: "Matthieu" },
    { id: "p-louba", nom: "Louba" },
    { id: "p-stephanie", nom: "Stéphanie" },
    { id: "p-cecile", nom: "Cécile" },
    { id: "p-assistantes", nom: "Assistantes de formation" },
    { id: "p-rba", nom: "RBA" },
  ],

  // etat : "en-route" | "parking" | "arrive"
  projets: [
    { id: "j1", ordre: 1, etat: "en-route", nom: "Actions rapides",
      objectif: "Alléger tout de suite le poste de Stéphanie et clarifier les circuits d'achat et de validation." },
    { id: "j2", ordre: 2, etat: "en-route", nom: "Tâches récurrentes et place pour l'imprévu",
      objectif: "Connaître le temps réel de chaque mission, garder une marge pour l'imprévu, repérer les pertes de temps." },
    { id: "j3", ordre: 3, etat: "en-route", nom: "Fiabiliser les reportings",
      objectif: "Disposer chaque mois d'un reporting fiable, lisible et rapproché de la comptabilité." },
    { id: "j4", ordre: 4, etat: "en-route", nom: "Ritualiser le management",
      objectif: "Installer un cadre régulier pour suivre la charge, le travail et le climat du service." },
    { id: "j5", ordre: 5, etat: "parking", nom: "Règles de contrôle des notes de frais", objectif: "" },
    { id: "j6", ordre: 6, etat: "parking", nom: "Procédures écrites des missions de Stéphanie", objectif: "" },
    { id: "j7", ordre: 7, etat: "parking", nom: "Outils : Dendreo, automatisation Lucca → Silae, outil de reporting", objectif: "" },
  ],

  // etat : "a-faire" | "en-cours" | "fait" | "bloque"
  actions: [
    { id: "a1", projetId: "j1", intitule: "Confier les courses du siège à Cécile", qui: ["p-matthieu"], echeance: "2026-12-31" },
    { id: "a2", projetId: "j1", intitule: "Confier la validation des factures de sous-traitance aux assistantes de formation", qui: ["p-matthieu"], echeance: "2026-12-31" },
    { id: "a3", projetId: "j1", intitule: "Formaliser le processus achat et contrôle interne : devis, déplacements, circuit des factures, délégation de signature (validation Matthieu)", qui: ["p-louba"], echeance: "2026-12-31" },

    { id: "a4", projetId: "j2", intitule: "Lister les missions récurrentes de Louba et Stéphanie : temps, fréquence, cible, risques, responsable", qui: ["p-louba", "p-stephanie"], echeance: "2026-12-31" },
    { id: "a5", projetId: "j2", intitule: "Mesurer la part de temps prise par l'imprévu", qui: ["p-louba"], echeance: "2026-12-31" },
    { id: "a6", projetId: "j2", intitule: "Identifier les missions qui peuvent revenir à Stéphanie (arbitrage Matthieu)", qui: ["p-louba"], echeance: "2026-12-31" },
    { id: "a7", projetId: "j2", intitule: "Construire l'agenda Outlook comme une to-do list quotidienne : récurrent planifié, créneaux gardés pour l'imprévu", qui: ["p-louba", "p-stephanie"], echeance: "2026-12-31" },
    { id: "a8", projetId: "j2", intitule: "En tirer une feuille de route d'optimisation (IA, outils existants et en déploiement)", qui: ["p-louba"], echeance: "2027-01-31" },

    { id: "a9", projetId: "j3", intitule: "Définir les indicateurs de pilotage : CA et marge par client, produit, commercial", qui: ["p-matthieu", "p-louba"], echeance: "2027-01-31" },
    { id: "a10", projetId: "j3", intitule: "Produire une situation comptable mensuelle", qui: ["p-louba", "p-rba"], echeance: "2027-03-31" },
    { id: "a11", projetId: "j3", intitule: "Mettre en place le budget / réalisé mensuel par poste", qui: ["p-louba"], echeance: "2027-03-31" },
    { id: "a12", projetId: "j3", intitule: "Construire un suivi fiable de la masse salariale", qui: ["p-louba"], echeance: "2027-03-31" },
    { id: "a13", projetId: "j3", intitule: "Fiabiliser le calcul du seuil de rentabilité", qui: ["p-louba", "p-rba"], echeance: "2027-03-31" },
    { id: "a14", projetId: "j3", intitule: "Construire une prévision de trésorerie", qui: ["p-louba", "p-rba"], echeance: "2027-03-31" },

    { id: "a15", projetId: "j4", intitule: "Lancer le Top 10 min quotidien (fait, pas fait, ce qui coince, le lendemain)", qui: ["p-louba", "p-stephanie"], echeance: "2026-12-31" },
    { id: "a16", projetId: "j4", intitule: "Lancer le point mensuel du service (1 h : le travail et comment on le vit, + et –, NER)", qui: ["p-louba", "p-stephanie"], echeance: "2026-12-31" },
    { id: "a17", projetId: "j4", intitule: "Lancer le point mensuel management Louba et Matthieu", qui: ["p-louba", "p-matthieu"], echeance: "2026-12-31" },
    { id: "a18", projetId: "j4", intitule: "Planifier le bilan annuel à trois", qui: ["p-matthieu"], echeance: "2027-10-31" },
  ].map((a, i) => ({ etat: "a-faire", ordre: i + 1, nouvelles: [], ...a })),

  // Tout ce qui bouge (états, échéances, nouvelles) : sert à « Ce qui a bougé »
  journal: [],

  dernierPoint: null, // { date, par }
};
