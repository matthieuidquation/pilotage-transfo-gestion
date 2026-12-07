// Plan d'action du service gestion — interface.
// Les données passent uniquement par l'objet `Donnees` (voir donnees.js).

// ---------------------------------------------------------------------------
// Libellés
// ---------------------------------------------------------------------------
const ETATS = { "a-faire": "À faire", "en-cours": "En cours", fait: "Fait", bloque: "Bloqué" };
const ETATS_PROJET = { "en-route": "En route", parking: "Au parking", arrive: "Arrivé" };
const JOURS_A_VENIR = 15;

// ---------------------------------------------------------------------------
// Utilitaires
// ---------------------------------------------------------------------------
const $ = (sel, racine = document) => racine.querySelector(sel);
const $$ = (sel, racine = document) => [...racine.querySelectorAll(sel)];

function esc(t) {
  return String(t ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function versDate(iso) {
  if (!iso) return null;
  const [a, m, j] = iso.slice(0, 10).split("-").map(Number);
  return new Date(a, m - 1, j);
}
function aujourdhui() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
const dateCourte = (iso) => (iso ? versDate(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }) : "—");
const dateLongue = (iso) => (iso ? versDate(iso).toLocaleDateString("fr-FR") : "—");
const dateHeure = (iso) => {
  const d = new Date(iso);
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }) + " à " +
    d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
};
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

// ---------------------------------------------------------------------------
// État
// ---------------------------------------------------------------------------
let E = null;
const rafraichir = () => { E = Donnees.lire(); };

let filtreQui = "tous";
let masquerFaites = false;
try { masquerFaites = localStorage.getItem("idq-plan-masquer-faites") === "1"; } catch (e) {}

const nomPersonne = (id) => E.personnes.find((p) => p.id === id)?.nom ?? "?";
const libelleQui = (ids) => (ids?.length ? ids.map(nomPersonne).join(", ") : "À définir");
const projet = (id) => E.projets.find((p) => p.id === id);
const projetsPar = (etat) => E.projets.filter((p) => p.etat === etat).sort((a, b) => a.ordre - b.ordre);
const actionsDe = (projetId) => E.actions.filter((a) => a.projetId === projetId).sort((a, b) => a.ordre - b.ordre);
const actionsEnRoute = () => E.actions.filter((a) => projet(a.projetId)?.etat === "en-route");

const enRetard = (a) => a.etat !== "fait" && a.echeance && versDate(a.echeance) < aujourdhui();
function bientot(a) {
  if (a.etat === "fait" || !a.echeance || enRetard(a)) return false;
  const limite = aujourdhui(); limite.setDate(limite.getDate() + JOURS_A_VENIR);
  return versDate(a.echeance) <= limite;
}
const pourQui = (a) => filtreQui === "tous" || a.qui.includes(filtreQui);

// ---------------------------------------------------------------------------
// Morceaux d'interface
// ---------------------------------------------------------------------------
const options = (dico, choisi) =>
  Object.entries(dico).map(([v, l]) => `<option value="${v}" ${v === choisi ? "selected" : ""}>${l}</option>`).join("");

function toast(message) {
  let t = $("#toast");
  if (!t) {
    t = document.createElement("p");
    t.id = "toast"; t.className = "bulle toast"; t.setAttribute("role", "status");
    document.body.append(t);
  }
  t.textContent = message;
  t.classList.add("toast--visible");
  clearTimeout(toast.minuteur);
  toast.minuteur = setTimeout(() => t.classList.remove("toast--visible"), 2200);
}

function filtres() {
  const ids = new Set(actionsEnRoute().flatMap((a) => a.qui));
  const personnes = E.personnes.filter((p) => ids.has(p.id) || p.id === filtreQui);
  return `
    <div class="ligne filtres" role="group" aria-label="Filtrer par personne">
      <span class="texte-doux petit">Qui ?</span>
      <button class="filtre" aria-pressed="${filtreQui === "tous"}" data-filtre="tous">Tout le monde</button>
      ${personnes.map((p) => `<button class="filtre" aria-pressed="${filtreQui === p.id}" data-filtre="${p.id}">${esc(p.nom)}</button>`).join("")}
    </div>`;
}

// Une ligne d'action (utilisée dans le plan et dans le suivi)
function ligneAction(a, { avecProjet = false } = {}) {
  const retard = enRetard(a);
  const derniere = a.nouvelles[0];
  return `
    <li class="ligne-action etat--${a.etat} ${retard ? "ligne-action--retard" : ""}" data-id="${a.id}">
      <button class="la-intitule" data-action="ouvrir-action">
        ${avecProjet ? `<span class="la-projet">${esc(projet(a.projetId)?.nom)}</span>` : ""}
        ${esc(a.intitule)}
      </button>
      <span class="la-qui">${esc(libelleQui(a.qui))}</span>
      <span class="la-date ${retard ? "texte-rouge" : ""}">
        ${a.echeance ? dateCourte(a.echeance) : "—"}
        ${retard ? `<span class="pilule retard">En retard</span>` : ""}
      </span>
      <span class="la-etat">
        <select class="select-pilule etat-pilule--${a.etat}" data-champ="etat" aria-label="État de l'action">${options(ETATS, a.etat)}</select>
      </span>
      <span class="la-nouvelle">
        ${derniere
          ? `<span class="nouvelle-texte"><strong>${dateCourte(derniere.date)} · ${esc(derniere.auteur)}</strong> ${esc(derniere.texte)}</span>`
          : `<span class="texte-doux">—</span>`}
        <button class="bouton bouton--discret bouton--petit la-plus" data-action="ajouter-nouvelle" title="Ajouter une nouvelle">+ nouvelle</button>
      </span>
    </li>`;
}

const enteteLignes = () => `
  <li class="ligne-action ligne-action--entete" aria-hidden="true">
    <span>Action</span><span>Qui</span><span>Pour le</span><span>État</span><span>Dernière nouvelle</span>
  </li>`;

// ---------------------------------------------------------------------------
// Fenêtres
// ---------------------------------------------------------------------------
function ouvrirFenetre(dlg, auValider) {
  dlg.returnValue = "";
  dlg.showModal();
  dlg.onclose = async () => { if (dlg.returnValue) await auValider(dlg.returnValue); };
}

// Question intégrée (remplace confirm() et prompt(), bloqués sur claude.ai)
function demander({ titre, message = "", valeur, ok = "Valider", danger = false }) {
  const dlg = $("#dlg-question");
  const avecChamp = valeur !== undefined;
  $("#dlg-question-titre").textContent = titre;
  $("#dlg-question-message").textContent = message;
  $("#dlg-question-message").hidden = !message;
  $("#f-question").hidden = !avecChamp;
  $("#f-question").required = avecChamp;
  $("#f-question").value = avecChamp ? valeur : "";
  $("#dlg-question-ok").textContent = ok;
  $("#dlg-question-ok").classList.toggle("bouton--sombre", danger);
  dlg.returnValue = "";
  dlg.showModal();
  if (avecChamp) $("#f-question").focus();
  return new Promise((resoudre) => {
    dlg.onclose = () => {
      const valide = dlg.returnValue === "valider";
      resoudre(avecChamp ? (valide ? $("#f-question").value.trim() || null : null) : valide);
    };
  });
}

function remplirQui(choisis) {
  const conteneur = $("#f-a-qui");
  conteneur.innerHTML =
    E.personnes.map((p) => `
      <label class="choix-pilule">
        <input type="checkbox" value="${p.id}" ${choisis.includes(p.id) ? "checked" : ""}>
        <span>${esc(p.nom)}</span>
      </label>`).join("") +
    `<button type="button" class="bouton bouton--discret bouton--petit" id="ajout-personne">+ Quelqu'un d'autre</button>`;
  $("#ajout-personne").onclick = async () => {
    const coches = $$("input:checked", conteneur).map((i) => i.value);
    const nom = await demander({ titre: "Ajouter une personne", valeur: "", ok: "Ajouter" });
    if (!nom) return;
    const p = await Donnees.ajouterPersonne(nom);
    rafraichir();
    remplirQui([...coches, p.id]);
  };
}

function fenetreAction(action, projetId) {
  const dlg = $("#dlg-action");
  const a = action ?? { intitule: "", qui: filtreQui !== "tous" ? [filtreQui] : [], echeance: null, etat: "a-faire", nouvelles: [], projetId };
  $("#dlg-action-titre").textContent = action ? "L'action" : "Nouvelle action";
  $("#f-a-intitule").value = a.intitule;
  $("#f-a-echeance").value = a.echeance ?? "";
  $("#f-a-etat").innerHTML = options(ETATS, a.etat);
  $("#f-a-projet").innerHTML = E.projets
    .filter((p) => p.etat !== "arrive" || p.id === a.projetId)
    .map((p) => `<option value="${p.id}" ${p.id === a.projetId ? "selected" : ""}>${esc(p.nom)}${p.etat === "parking" ? " (au parking)" : ""}</option>`).join("");
  $("#f-a-nouvelle").value = "";
  $("#dlg-action-supprimer").hidden = !action;
  remplirQui(a.qui);
  $("#dlg-action-fil").innerHTML = a.nouvelles.length
    ? `<p class="etiquette">Les nouvelles</p>
       <ul class="fil">${a.nouvelles.map((n) => `<li><span class="fil-date">${dateHeure(n.date)} · ${esc(n.auteur)}</span>${esc(n.texte)}</li>`).join("")}</ul>`
    : "";

  ouvrirFenetre(dlg, async (choix) => {
    if (choix === "supprimer") {
      if (!(await demander({ titre: "Supprimer cette action ?", message: a.intitule, ok: "Supprimer", danger: true }))) return;
      await Donnees.supprimerAction(action.id);
      toast("Action supprimée");
      return afficher();
    }
    if (choix !== "valider") return;
    const champs = {
      intitule: $("#f-a-intitule").value.trim(),
      qui: $$("#f-a-qui input:checked").map((i) => i.value),
      echeance: $("#f-a-echeance").value || null,
      etat: $("#f-a-etat").value,
      projetId: $("#f-a-projet").value,
    };
    const nouvelle = $("#f-a-nouvelle").value;
    const id = action ? (await Donnees.majAction(action.id, champs)).id : (await Donnees.creerAction(champs.projetId, champs)).id;
    if (nouvelle.trim()) await Donnees.ajouterNouvelle(id, nouvelle);
    toast(champs.etat === "fait" && a.etat !== "fait" ? "Bravo, une de plus ! 🎉" : "Enregistré");
    afficher();
  });
}

function fenetreProjet(p, etatParDefaut) {
  const dlg = $("#dlg-projet");
  $("#dlg-projet-titre").textContent = p ? "Modifier le projet" : etatParDefaut === "parking" ? "Garer un projet au parking" : "Nouveau projet en route";
  $("#f-p-nom").value = p?.nom ?? "";
  $("#f-p-objectif").value = p?.objectif ?? "";
  $("#dlg-projet-supprimer").hidden = !p;
  ouvrirFenetre(dlg, async (choix) => {
    if (choix === "supprimer") {
      const n = actionsDe(p.id).length;
      const ok = await demander({
        titre: `Supprimer « ${p.nom} » ?`,
        message: n ? `Ses ${pluriel(n, "action")} seront aussi supprimées. Pour un projet terminé, préfère « Arrivé ».` : "",
        ok: "Supprimer", danger: true,
      });
      if (!ok) return;
      await Donnees.supprimerProjet(p.id);
      toast("Projet supprimé");
      return afficher();
    }
    if (choix !== "valider") return;
    const champs = { nom: $("#f-p-nom").value.trim(), objectif: $("#f-p-objectif").value.trim() };
    if (p) await Donnees.majProjet(p.id, champs);
    else await Donnees.creerProjet({ ...champs, etat: etatParDefaut });
    toast("Projet enregistré");
    afficher();
  });
}

function fenetreObjectif() {
  $("#f-ambition").value = E.objectif.ambition;
  $("#f-objectif-service").value = E.objectif.objectif;
  ouvrirFenetre($("#dlg-objectif"), async (choix) => {
    if (choix !== "valider") return;
    await Donnees.majObjectif({ ambition: $("#f-ambition").value.trim(), objectif: $("#f-objectif-service").value.trim() });
    toast("Cap mis à jour");
    afficher();
  });
}

// ---------------------------------------------------------------------------
// Écran 1 — Le plan d'action
// ---------------------------------------------------------------------------
function blocProjet(p) {
  const toutes = actionsDe(p.id);
  const faites = toutes.filter((a) => a.etat === "fait").length;
  const pct = toutes.length ? Math.round((faites / toutes.length) * 100) : 0;
  const visibles = toutes.filter(pourQui).filter((a) => !masquerFaites || a.etat !== "fait");
  if (filtreQui !== "tous" && !toutes.some(pourQui)) return "";
  return `
    <section class="projet" data-projet="${p.id}">
      <div class="projet-entete">
        <div class="projet-titre">
          <h2>${esc(p.nom)}</h2>
          ${p.objectif ? `<p class="texte-doux petit">${esc(p.objectif)}</p>` : ""}
        </div>
        <div class="projet-avancement" title="${faites} action${faites > 1 ? "s" : ""} faite${faites > 1 ? "s" : ""} sur ${toutes.length}">
          <div class="progression progression--safe"><span style="width:${pct}%"></span></div>
          <span class="petit"><strong>${faites}/${toutes.length}</strong> faites</span>
        </div>
        <div class="ligne projet-boutons">
          <button class="bouton bouton--discret bouton--petit" data-action="modifier-projet">Modifier</button>
          <button class="bouton bouton--discret bouton--petit" data-action="garer-projet" title="Mettre en pause ce projet">Au parking</button>
          <button class="bouton bouton--secondaire bouton--petit" data-action="arriver-projet">Arrivé ✓</button>
        </div>
      </div>
      <ul class="lignes">
        ${visibles.length ? enteteLignes() + visibles.map((a) => ligneAction(a)).join("") : `<li class="vide texte-doux">${toutes.length ? "Rien à afficher avec ce filtre." : "Pas encore d'action."}</li>`}
      </ul>
      <button class="bouton bouton--discret bouton--petit ajout-action" data-action="nouvelle-action">+ Ajouter une action</button>
    </section>`;
}

function ecranPlan() {
  const enRoute = projetsPar("en-route");
  const parking = projetsPar("parking");
  const arrives = projetsPar("arrive");

  $("#vue").innerHTML = `
    <section class="cap">
      <p class="accroche cap-titre">Notre cap</p>
      <div class="cap-texte">
        <p>${esc(E.objectif.objectif)}</p>
        <p class="texte-doux petit">${esc(E.objectif.ambition)}</p>
      </div>
      <button class="bouton bouton--discret bouton--petit" data-action="modifier-objectif">Modifier</button>
    </section>

    <div class="ligne barre-outils">
      ${filtres()}
      <span class="espace-flex"></span>
      <label class="case petit"><input type="checkbox" id="masquer-faites" ${masquerFaites ? "checked" : ""}> Masquer les actions faites</label>
    </div>

    <h2 class="titre-tiroir"><span class="pastille pastille--route"></span> En route <span class="badge badge--doux">${enRoute.length}</span></h2>
    ${enRoute.map(blocProjet).join("") || `<p class="texte-doux">Aucun projet en route. Sors-en un du parking !</p>`}
    <button class="bouton bouton--secondaire bouton--petit" data-action="nouveau-projet" data-etat="en-route">+ Nouveau projet en route</button>

    <section class="parking">
      <h2 class="titre-tiroir"><span class="pastille pastille--parking"></span> Au parking <span class="badge badge--doux">${parking.length}</span></h2>
      <p class="texte-doux petit">Les projets prévus, qu'on démarrera plus tard.</p>
      <ul class="liste-parking">
        ${parking.map((p) => `
          <li class="ligne" data-projet="${p.id}">
            <span class="parking-nom">${esc(p.nom)}</span>
            <span class="texte-doux petit">${actionsDe(p.id).length ? pluriel(actionsDe(p.id).length, "action") + " prévue" + (actionsDe(p.id).length > 1 ? "s" : "") : ""}</span>
            <span class="espace-flex"></span>
            <button class="bouton bouton--discret bouton--petit" data-action="modifier-projet">Modifier</button>
            <button class="bouton bouton--petit" data-action="demarrer-projet">Mettre en route</button>
          </li>`).join("") || `<li class="texte-doux">Le parking est vide.</li>`}
      </ul>
      <button class="bouton bouton--discret bouton--petit" data-action="nouveau-projet" data-etat="parking">+ Garer un projet</button>
    </section>

    ${arrives.length ? `
    <details class="arrives">
      <summary><h2 class="titre-tiroir"><span class="pastille pastille--arrive"></span> Arrivés <span class="badge badge--doux">${arrives.length}</span></h2></summary>
      <ul class="liste-parking">
        ${arrives.map((p) => `
          <li class="ligne" data-projet="${p.id}">
            <span class="parking-nom">${esc(p.nom)}</span>
            <span class="texte-doux petit">${actionsDe(p.id).filter((a) => a.etat === "fait").length}/${actionsDe(p.id).length} faites</span>
            <span class="espace-flex"></span>
            <button class="bouton bouton--discret bouton--petit" data-action="demarrer-projet">Reprendre la route</button>
          </li>`).join("")}
      </ul>
    </details>` : ""}`;

  $("#masquer-faites").addEventListener("change", (e) => {
    masquerFaites = e.target.checked;
    try { localStorage.setItem("idq-plan-masquer-faites", masquerFaites ? "1" : "0"); } catch (err) {}
    afficher();
  });
}

// ---------------------------------------------------------------------------
// Écran 2 — Le suivi
// ---------------------------------------------------------------------------
function phraseJournal(j) {
  const action = j.actionId ? E.actions.find((a) => a.id === j.actionId) : null;
  const intitule = esc(action?.intitule ?? j.texte);
  switch (j.type) {
    case "etat":
      return `« ${intitule} » : ${ETATS[j.avant]} → <strong>${ETATS[j.apres]}</strong>${j.apres === "fait" ? " 🎉" : ""}`;
    case "echeance":
      return `« ${intitule} » : échéance ${dateLongue(j.avant)} → <strong>${dateLongue(j.apres)}</strong>`;
    case "nouvelle":
      return `« ${esc(action?.intitule ?? "Action supprimée")} » : ${esc(j.texte)}`;
    case "creation":
      return `Nouvelle action : « ${intitule} »`;
    case "suppression":
      return `Action supprimée : « ${esc(j.texte)} »`;
    case "projet":
      return j.avant
        ? `Projet « ${esc(j.texte)} » : ${ETATS_PROJET[j.avant]} → <strong>${ETATS_PROJET[j.apres]}</strong>`
        : `Nouveau projet « ${esc(j.texte)} » (${ETATS_PROJET[j.apres].toLowerCase()})`;
    default:
      return esc(j.texte);
  }
}

function ecranSuivi() {
  const depuis = E.dernierPoint?.date ?? null;
  const actives = actionsEnRoute().filter(pourQui);
  const retard = actives.filter(enRetard);
  const bloquees = actives.filter((a) => a.etat === "bloque" && !enRetard(a));
  const prochaines = actives.filter((a) => bientot(a) && a.etat !== "bloque");
  const journal = E.journal
    .filter((j) => !depuis || j.date > depuis)
    .filter((j) => {
      if (filtreQui === "tous") return true;
      const a = j.actionId && E.actions.find((x) => x.id === j.actionId);
      return a ? a.qui.includes(filtreQui) : false;
    });
  const faitesDepuis = new Set(
    journal.filter((j) => j.type === "etat" && j.apres === "fait").map((j) => j.actionId)
      .filter((id) => E.actions.find((a) => a.id === id)?.etat === "fait"),
  ).size;

  const parEcheance = (x, y) => (x.echeance ?? "9999").localeCompare(y.echeance ?? "9999");
  const aRegarder = [...retard.sort(parEcheance), ...bloquees.sort(parEcheance), ...prochaines.sort(parEcheance)];

  $("#vue").innerHTML = `
    <div class="ligne entete-suivi">
      <div>
        <h1>Le suivi</h1>
        <p class="texte-doux">${depuis
          ? `Dernier point le ${new Date(depuis).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} (${esc(E.dernierPoint.par)}).`
          : "Aucun point enregistré pour l'instant."}</p>
      </div>
      <span class="espace-flex"></span>
      <button class="bouton" data-action="point-fait">Point fait aujourd'hui ✓</button>
    </div>

    ${filtres()}

    <div class="compteurs">
      <div class="compteur compteur--retard"><strong>${retard.length}</strong><span>en retard</span></div>
      <div class="compteur compteur--bloque"><strong>${bloquees.length}</strong><span>bloquée${bloquees.length > 1 ? "s" : ""}</span></div>
      <div class="compteur compteur--bientot"><strong>${prochaines.length}</strong><span>à faire sous ${JOURS_A_VENIR} jours</span></div>
      <div class="compteur compteur--fait"><strong>${faitesDepuis}</strong><span>faite${faitesDepuis > 1 ? "s" : ""} ${depuis ? "depuis le dernier point" : "jusqu'ici"}</span></div>
    </div>

    <section class="bloc-suivi">
      <h2>À regarder ensemble</h2>
      ${aRegarder.length
        ? `<ul class="lignes">${enteteLignes()}${aRegarder.map((a) => ligneAction(a, { avecProjet: true })).join("")}</ul>`
        : `<div class="vide-heureux">
             <img src="../assets/mascotte/aply-zen.webp" alt="Aply, la mascotte ID.Quation, médite tranquillement">
             <p>Rien en retard, rien de bloqué, pas d'échéance dans les ${JOURS_A_VENIR} jours. On respire&nbsp;!</p>
           </div>`}
    </section>

    <section class="bloc-suivi">
      <h2>Ce qui a bougé ${depuis ? "depuis le dernier point" : ""} <span class="badge badge--doux">${journal.length}</span></h2>
      ${journal.length
        ? `<ul class="journal">${journal.map((j) => `
            <li class="journal--${j.type}"><span class="journal-date">${dateHeure(j.date)} · ${esc(j.auteur)}</span><span>${phraseJournal(j)}</span></li>`).join("")}</ul>`
        : `<p class="texte-doux">Rien n'a bougé ${depuis ? "depuis le dernier point" : "pour l'instant"}. Les changements d'état, d'échéance et les nouvelles s'afficheront ici.</p>`}
    </section>`;
}

// ---------------------------------------------------------------------------
// Interactions (déléguées)
// ---------------------------------------------------------------------------
document.addEventListener("click", async (e) => {
  const filtre = e.target.closest("[data-filtre]");
  if (filtre) { filtreQui = filtre.dataset.filtre; return afficher(); }

  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const idAction = btn.closest("[data-id]")?.dataset.id;
  const idProjet = btn.closest("[data-projet]")?.dataset.projet;
  const action = idAction && E.actions.find((a) => a.id === idAction);
  const p = idProjet && projet(idProjet);

  switch (btn.dataset.action) {
    case "modifier-objectif": return fenetreObjectif();
    case "ouvrir-action": return fenetreAction(action);
    case "nouvelle-action": return fenetreAction(null, idProjet);
    case "ajouter-nouvelle": {
      const texte = await demander({ titre: "Une nouvelle", message: action.intitule, valeur: "", ok: "Ajouter" });
      if (!texte) return;
      await Donnees.ajouterNouvelle(action.id, texte);
      toast("Nouvelle ajoutée");
      return afficher();
    }
    case "nouveau-projet": return fenetreProjet(null, btn.dataset.etat);
    case "modifier-projet": return fenetreProjet(p);
    case "garer-projet":
      await Donnees.majProjet(p.id, { etat: "parking" });
      toast("Projet garé au parking");
      return afficher();
    case "demarrer-projet":
      await Donnees.majProjet(p.id, { etat: "en-route" });
      toast("C'est parti ! 🚀");
      return afficher();
    case "arriver-projet": {
      const reste = actionsDe(p.id).filter((a) => a.etat !== "fait").length;
      const ok = await demander({
        titre: `« ${p.nom} » est arrivé ?`,
        message: reste ? `Il reste ${pluriel(reste, "action")} non faite${reste > 1 ? "s" : ""}. Tu peux le marquer arrivé quand même.` : "Toutes les actions sont faites. Bravo !",
        ok: "Oui, arrivé",
      });
      if (!ok) return;
      await Donnees.majProjet(p.id, { etat: "arrive" });
      toast("Projet arrivé. Beau travail ! 🎉");
      return afficher();
    }
    case "point-fait": {
      const ok = await demander({
        titre: "Point fait aujourd'hui ?",
        message: "« Ce qui a bougé » repartira de maintenant pour le prochain point.",
        ok: "Oui, point fait",
      });
      if (!ok) return;
      await Donnees.pointFait();
      toast("Point enregistré. À la semaine prochaine !");
      return afficher();
    }
  }
});

// Changement d'état en un clic
document.addEventListener("change", async (e) => {
  const sel = e.target.closest("select[data-champ='etat']");
  if (!sel) return;
  const id = sel.closest("[data-id]").dataset.id;
  await Donnees.majAction(id, { etat: sel.value });
  toast(sel.value === "fait" ? "Bravo, une de plus ! 🎉" : "État mis à jour");
  afficher();
});

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------
const routeCourante = () => (location.hash.replace("#", "") === "suivi" ? "suivi" : "plan");

function afficher() {
  rafraichir();
  const route = routeCourante();
  $$("[data-nav]").forEach((a) => a.toggleAttribute("aria-current", a.dataset.nav === route));
  const alertes = actionsEnRoute().filter((a) => enRetard(a) || a.etat === "bloque").length;
  $("#badge-suivi").hidden = !alertes;
  $("#badge-suivi").textContent = alertes;
  if (route === "suivi") ecranSuivi();
  else ecranPlan();
}

window.addEventListener("hashchange", () => { window.scrollTo(0, 0); afficher(); });

(async function demarrer() {
  await Donnees.charger();
  rafraichir();
  const choix = $("#choix-utilisateur");
  choix.innerHTML = E.utilisateurs.map((u) => `<option ${u === Donnees.utilisateurCourant() ? "selected" : ""}>${esc(u)}</option>`).join("");
  choix.addEventListener("change", async () => {
    await Donnees.changerUtilisateur(choix.value);
    toast(`Bonjour ${choix.value} !`);
  });
  $("#pilule-demo").hidden = Donnees.mode !== "demo";
  $("#reinitialiser").hidden = Donnees.mode !== "demo";
  $("#reinitialiser").addEventListener("click", async () => {
    const ok = await demander({
      titre: "Réinitialiser la démo ?",
      message: "Les données de départ reviennent. Les modifications faites dans ce navigateur seront effacées.",
      ok: "Réinitialiser", danger: true,
    });
    if (!ok) return;
    await Donnees.reinitialiser();
    toast("Données de départ rechargées");
    afficher();
  });
  afficher();
})();
