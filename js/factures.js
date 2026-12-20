// Variable globale pour rafraîchir le tableau après chaque action
let tableau = null;
let factureCourante = null;

// Récupérer les éléments HTML de la page
const modalFacture = document.getElementById("modal-facture");
const modalTitre = document.getElementById("modal-titre");
const formFacture = document.getElementById("form-facture");
const champId = document.getElementById("facture-id");
const champNumero = document.getElementById("champ-numero");
const champStatut = document.getElementById("champ-statut");
const champCommande = document.getElementById("champ-commande");
const champClientId = document.getElementById("champ-client-id");
const champClientNom = document.getElementById("champ-client-nom");
const champDate = document.getElementById("champ-date");
const champEcheance = document.getElementById("champ-echeance");
const champHT = document.getElementById("champ-ht");
const champTVA = document.getElementById("champ-tva");
const champTTC = document.getElementById("champ-ttc");
const formErreur = document.getElementById("form-erreur");

const modalDetails = document.getElementById("modal-details");
const contenuDetails = document.getElementById("contenu-details");
const detailsLignes = document.getElementById("details-lignes");
const zoneListeFactures = document.getElementById("zone-liste-factures");
const vueFactureImprimable = document.getElementById("vue-facture-imprimable");
const contenuImpression = document.getElementById("contenu-impression");

// Arrondir un nombre à 2 décimales
function arrondir2(nombre) {
  return Math.round(Number(nombre) * 100) / 100;
}

// Formater un montant en dirhams (MAD)
function formaterMAD(nombre) {
  const val = Number(nombre) || 0;
  return val.toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + " MAD";
}

// Retourner une date YYYY-MM-DD (aujourd'hui + nbJours)
function datePlusJours(nbJours) {
  const d = new Date();
  d.setDate(d.getDate() + nbJours);
  const annee = d.getFullYear();
  const mois = d.getMonth() + 1;
  const jour = d.getDate();
  const moisTxt = mois < 10 ? "0" + mois : String(mois);
  const jourTxt = jour < 10 ? "0" + jour : String(jour);
  return annee + "-" + moisTxt + "-" + jourTxt;
}

// 1. Calculer le prochain ID disponible
function prochainId() {
  const liste = voir(KEYS.FACTURES);
  let max = 0;
  for (let i = 0; i < liste.length; i++) {
    if (Number(liste[i].id) > max) {
      max = Number(liste[i].id);
    }
  }
  return max + 1;
}

// 2. Générer le prochain numéro de facture (ex: FAC-2026-0061)
function prochainNumero() {
  const idSuivant = prochainId();
  let suffixe = String(idSuivant);
  while (suffixe.length < 4) {
    suffixe = "0" + suffixe;
  }
  return "FAC-2026-" + suffixe;
}

// 3. Trouver le nom complet d'un client par son ID
function trouverNomClient(clientId) {
  const clients = voir(KEYS.CLIENTS);
  for (let i = 0; i < clients.length; i++) {
    if (String(clients[i].id) === String(clientId)) {
      return clients[i].nom || clients[i].entreprise || ("Client #" + clientId);
    }
  }
  return "Client #" + clientId;
}

// 4. Trouver le nom d'un produit par son ID
function trouverNomProduit(produitId) {
  const produits = voir(KEYS.PRODUITS);
  for (let i = 0; i < produits.length; i++) {
    if (String(produits[i].id) === String(produitId)) {
      return produits[i].nom;
    }
  }
  return "Produit #" + produitId;
}

// 5. Remplir la liste déroulante des commandes associées
function remplirSelectCommandes(commandeSelectionnee, clientNomSecours) {
  const commandes = voir(KEYS.COMMANDES);
  champCommande.innerHTML = "";

  const optionVide = document.createElement("option");
  optionVide.value = "";
  optionVide.textContent = "-- Choisir une commande --";
  champCommande.appendChild(optionVide);

  let trouvee = false;
  for (let i = 0; i < commandes.length; i++) {
    const cmd = commandes[i];
    const nomClient = trouverNomClient(cmd.clientId);
    const opt = document.createElement("option");
    opt.value = cmd.id;
    opt.textContent = "Commande #" + cmd.id + " — " + nomClient + " (" + formaterMAD(cmd.total) + ")";
    if (String(cmd.id) === String(commandeSelectionnee)) {
      opt.selected = true;
      trouvee = true;
    }
    champCommande.appendChild(opt);
  }

  // En édition d'une facture existante dont l'ID commande vient du jeu de démo (101..160)
  if (commandeSelectionnee && !trouvee) {
    const optExistante = document.createElement("option");
    optExistante.value = commandeSelectionnee;
    optExistante.textContent = "Commande #" + commandeSelectionnee + " — " + (clientNomSecours || "Commande archivée");
    optExistante.selected = true;
    champCommande.appendChild(optExistante);
  }
}

// 6. Calculer automatiquement la TVA (20%) et le TTC à partir du montant HT
function calculerMontants() {
  const ht = Number(champHT.value) || 0;
  if (ht <= 0) {
    champTVA.value = "0.00";
    champTTC.value = "0.00";
    return;
  }
  const tva = arrondir2(ht * 0.20);
  const ttc = arrondir2(ht + tva);
  champTVA.value = tva.toFixed(2);
  champTTC.value = ttc.toFixed(2);
}

// 7. Remplir client et montant HT automatiquement quand on choisit une commande
function quandCommandeChange() {
  const cmdId = champCommande.value;
  if (cmdId === "") {
    champClientId.value = "";
    champClientNom.value = "";
    champHT.value = "";
    calculerMontants();
    return;
  }

  const commandes = voir(KEYS.COMMANDES);
  for (let i = 0; i < commandes.length; i++) {
    if (String(commandes[i].id) === String(cmdId)) {
      champClientId.value = commandes[i].clientId;
      champClientNom.value = trouverNomClient(commandes[i].clientId);
      champHT.value = arrondir2(commandes[i].total).toFixed(2);
      calculerMontants();
      return;
    }
  }
}

// 8. Mettre à jour les 3 cartes de synthèse en haut de la page
function mettreAJourResume() {
  const factures = voir(KEYS.FACTURES);
  let totalTTC = 0;
  let totalPayees = 0;
  let totalImpayees = 0;

  for (let i = 0; i < factures.length; i++) {
    const f = factures[i];
    const ttc = Number(f.montantTTC) || 0;
    totalTTC += ttc;

    if (f.statut === "Payee" || f.statut === "Payée") {
      totalPayees += ttc;
    } else if (f.statut !== "Annulee" && f.statut !== "Annulée") {
      totalImpayees += ttc;
    }
  }

  document.getElementById("resume-total-ttc").textContent = formaterMAD(totalTTC);
  document.getElementById("resume-payees").textContent = formaterMAD(totalPayees);
  document.getElementById("resume-impayees").textContent = formaterMAD(totalImpayees);
}

// 9. Ouvrir la modale pour CRÉER une nouvelle facture
function ouvrirAjout() {
  modalTitre.textContent = "Nouvelle facture";
  champId.value = "";
  champNumero.value = prochainNumero();
  champStatut.value = "En attente";
  remplirSelectCommandes("", "");
  champClientId.value = "";
  champClientNom.value = "";
  champDate.value = datePlusJours(0);
  champEcheance.value = datePlusJours(30);
  champHT.value = "";
  calculerMontants();
  formErreur.textContent = "";
  modalFacture.showModal();
}

// 10. Ouvrir la modale pour MODIFIER une facture existante
function ouvrirModification(facture) {
  modalTitre.textContent = "Modifier la facture " + facture.numero;
  champId.value = facture.id;
  champNumero.value = facture.numero;
  champStatut.value = facture.statut;
  remplirSelectCommandes(facture.commandeId, facture.clientNom);
  champClientId.value = facture.clientId;
  champClientNom.value = facture.clientNom;
  champDate.value = facture.date;
  champEcheance.value = facture.dateEcheance || facture.date;
  champHT.value = Number(facture.montantHT).toFixed(2);
  calculerMontants();
  formErreur.textContent = "";
  modalFacture.showModal();
}

// 11. Afficher les DÉTAILS d'une facture (+ lignes de la commande si disponibles)
function voirDetails(facture) {
  factureCourante = facture;
  contenuDetails.innerHTML =
    "<dt>Numéro</dt><dd>" + facture.numero + "</dd>" +
    "<dt>Client</dt><dd>" + facture.clientNom + "</dd>" +
    "<dt>Commande liée</dt><dd>#" + facture.commandeId + "</dd>" +
    "<dt>Date</dt><dd>" + facture.date + "</dd>" +
    "<dt>Échéance</dt><dd>" + (facture.dateEcheance || "-") + "</dd>" +
    "<dt>Montant HT</dt><dd>" + formaterMAD(facture.montantHT) + "</dd>" +
    "<dt>TVA (20%)</dt><dd>" + formaterMAD(facture.tva) + "</dd>" +
    "<dt>Montant TTC</dt><dd><strong>" + formaterMAD(facture.montantTTC) + "</strong></dd>" +
    "<dt>Statut</dt><dd>" + facture.statut + "</dd>";

  // Chercher les lignes produits de la commande liée
  const commandes = voir(KEYS.COMMANDES);
  let commandeLiee = null;
  for (let i = 0; i < commandes.length; i++) {
    if (String(commandes[i].id) === String(facture.commandeId)) {
      commandeLiee = commandes[i];
      break;
    }
  }

  detailsLignes.innerHTML = "";
  if (commandeLiee && commandeLiee.lignes && commandeLiee.lignes.length > 0) {
    let htmlLignes =
      '<p class="text-xs font-semibold uppercase tracking-wide text-[#6D7175] mb-2">Produits de la commande #' + commandeLiee.id + "</p>" +
      '<div class="border border-[#E1E3E5] rounded-lg overflow-hidden">' +
      '<table class="w-full text-xs text-left">' +
      '<thead class="bg-[#F9FAFB] text-[#6D7175]"><tr>' +
      '<th class="px-3 py-2">Produit</th><th class="px-3 py-2 text-right">Qté</th><th class="px-3 py-2 text-right">PU</th>' +
      "</tr></thead><tbody>";

    for (let j = 0; j < commandeLiee.lignes.length; j++) {
      const lig = commandeLiee.lignes[j];
      htmlLignes +=
        '<tr class="border-t border-[#E1E3E5]">' +
        '<td class="px-3 py-2 text-[#202223]">' + trouverNomProduit(lig.produitId) + "</td>" +
        '<td class="px-3 py-2 text-right">' + lig.quantite + "</td>" +
        '<td class="px-3 py-2 text-right">' + formaterMAD(lig.prixUnitaire) + "</td>" +
        "</tr>";
    }
    htmlLignes += "</tbody></table></div>";
    detailsLignes.innerHTML = htmlLignes;
  }

  modalDetails.showModal();
}

// 11b. Ouvrir la vue facture imprimable dédiée (Signature Anas)
function ouvrirVueImprimable(facture) {
  if (!facture) return;

  const commandes = voir(KEYS.COMMANDES);
  let commandeLiee = null;
  for (let i = 0; i < commandes.length; i++) {
    if (String(commandes[i].id) === String(facture.commandeId)) {
      commandeLiee = commandes[i];
      break;
    }
  }

  let lignesHtml = "";
  if (commandeLiee && commandeLiee.lignes && commandeLiee.lignes.length > 0) {
    for (let j = 0; j < commandeLiee.lignes.length; j++) {
      const lig = commandeLiee.lignes[j];
      const sousTotal = arrondir2(Number(lig.quantite) * Number(lig.prixUnitaire));
      lignesHtml +=
        '<tr class="border-b border-[#E1E3E5]">' +
        '<td class="py-2.5 px-3 text-[#202223]">' + trouverNomProduit(lig.produitId) + "</td>" +
        '<td class="py-2.5 px-3 text-right">' + lig.quantite + "</td>" +
        '<td class="py-2.5 px-3 text-right">' + formaterMAD(lig.prixUnitaire) + "</td>" +
        '<td class="py-2.5 px-3 text-right font-medium">' + formaterMAD(sousTotal) + "</td>" +
        "</tr>";
    }
  } else {
    lignesHtml =
      '<tr><td colspan="4" class="py-3 px-3 text-center text-[#6D7175]">Prestation / Commande #' + facture.commandeId + "</td></tr>";
  }

  contenuImpression.innerHTML =
    '<div class="flex flex-wrap justify-between gap-4 pb-6 mb-6 border-b border-[#E1E3E5]">' +
    '  <div>' +
    '    <h2 class="text-xl font-bold text-[#202223]">Back-Office Entreprise</h2>' +
    '    <p class="text-xs text-[#6D7175] mt-1">EMSI Option 3IIR • Facturation</p>' +
    '  </div>' +
    '  <div class="text-right">' +
    '    <p class="text-xs uppercase tracking-wider text-[#6D7175]">Facture</p>' +
    '    <p class="text-lg font-bold text-[#008060]">' + facture.numero + "</p>" +
    '    <p class="text-xs text-[#6D7175] mt-1">Statut : <strong class="text-[#202223]">' + facture.statut + "</strong></p>" +
    '  </div>' +
    '</div>' +
    '<div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-sm">' +
    '  <div>' +
    '    <p class="text-xs uppercase tracking-wider text-[#6D7175] mb-1">Facturé à</p>' +
    '    <p class="font-semibold text-[#202223]">' + facture.clientNom + "</p>" +
    '    <p class="text-xs text-[#6D7175]">Commande liée : #' + facture.commandeId + "</p>" +
    '  </div>' +
    '  <div class="sm:text-right">' +
    '    <p class="text-xs text-[#6D7175]">Date d\'émission : <strong class="text-[#202223]">' + facture.date + "</strong></p>" +
    '    <p class="text-xs text-[#6D7175] mt-1">Date d\'échéance : <strong class="text-[#202223]">' + (facture.dateEcheance || "-") + "</strong></p>" +
    '  </div>' +
    '</div>' +
    '<div class="border border-[#E1E3E5] rounded-lg overflow-hidden mb-6">' +
    '  <table class="w-full text-sm text-left">' +
    '    <thead class="bg-[#F9FAFB] text-xs uppercase text-[#6D7175] border-b border-[#E1E3E5]">' +
    '      <tr>' +
    '        <th class="py-2.5 px-3">Produit</th>' +
    '        <th class="py-2.5 px-3 text-right">Qté</th>' +
    '        <th class="py-2.5 px-3 text-right">Prix unitaire</th>' +
    '        <th class="py-2.5 px-3 text-right">Total</th>' +
    '      </tr>' +
    '    </thead>' +
    '    <tbody>' + lignesHtml + "</tbody>" +
    '  </table>' +
    '</div>' +
    '<div class="flex justify-end">' +
    '  <div class="w-full sm:w-64 space-y-2 text-sm">' +
    '    <div class="flex justify-between text-[#6D7175]"><span>Montant HT</span><span>' + formaterMAD(facture.montantHT) + "</span></div>" +
    '    <div class="flex justify-between text-[#6D7175]"><span>TVA (20%)</span><span>' + formaterMAD(facture.tva) + "</span></div>" +
    '    <div class="flex justify-between pt-2 border-t border-[#E1E3E5] text-base font-bold text-[#202223]"><span>Total TTC</span><span>' + formaterMAD(facture.montantTTC) + "</span></div>" +
    '  </div>' +
    '</div>';

  modalDetails.close();
  zoneListeFactures.classList.add("hidden");
  vueFactureImprimable.classList.remove("hidden");
}

function fermerVueImprimable() {
  vueFactureImprimable.classList.add("hidden");
  zoneListeFactures.classList.remove("hidden");
}

// 12. SUPPRIMER une facture (uniquement si Admin)
function supprimerFacture(facture) {
  if (typeof estAdmin === "function" && !estAdmin()) {
    Table.afficherMessage("Action refusée", "Seul un administrateur peut supprimer une facture.");
    return;
  }
  Table.confirmerSuppression(
    "Supprimer la facture",
    "Voulez-vous vraiment supprimer la facture " + facture.numero + " ? Cette action est irréversible.",
    function () {
      supprimer(KEYS.FACTURES, facture.id);
      tableau.refresh();
      mettreAJourResume();
    }
  );
}

// 13. Enregistrer le formulaire (Ajout ou Modification)
function enregistrerFacture(event) {
  event.preventDefault();

  const idModif = champId.value;
  const numero = champNumero.value.trim();
  const commandeId = Number(champCommande.value);
  const clientId = Number(champClientId.value) || 0;
  const clientNom = champClientNom.value.trim();
  const date = champDate.value;
  const dateEcheance = champEcheance.value;
  const montantHT = arrondir2(champHT.value);
  const statut = champStatut.value;

  if (!commandeId || clientNom === "") {
    formErreur.textContent = "Veuillez sélectionner une commande associée.";
    return;
  }
  if (date === "" || dateEcheance === "") {
    formErreur.textContent = "Veuillez renseigner la date et la date d'échéance.";
    return;
  }
  if (dateEcheance < date) {
    formErreur.textContent = "La date d'échéance doit être supérieure ou égale à la date.";
    return;
  }
  if (isNaN(montantHT) || montantHT <= 0) {
    formErreur.textContent = "Le montant HT doit être supérieur à 0.";
    return;
  }

  const tva = arrondir2(montantHT * 0.20);
  const montantTTC = arrondir2(montantHT + tva);

  if (idModif === "") {
    // Cas AJOUT
    const nouvelleFacture = {
      id: prochainId(),
      numero: numero,
      clientId: clientId,
      clientNom: clientNom,
      commandeId: commandeId,
      date: date,
      dateEcheance: dateEcheance,
      montantHT: montantHT,
      tva: tva,
      montantTTC: montantTTC,
      statut: statut
    };
    ajouter(KEYS.FACTURES, nouvelleFacture);
  } else {
    // Cas MODIFICATION
    modifier(KEYS.FACTURES, idModif, {
      numero: numero,
      clientId: clientId,
      clientNom: clientNom,
      commandeId: commandeId,
      date: date,
      dateEcheance: dateEcheance,
      montantHT: montantHT,
      tva: tva,
      montantTTC: montantTTC,
      statut: statut
    });
  }

  modalFacture.close();
  tableau.refresh();
  mettreAJourResume();
}

// 14. Brancher les événements et démarrer le tableau
document.getElementById("btn-ajouter").onclick = ouvrirAjout;
document.getElementById("btn-annuler").onclick = function () {
  modalFacture.close();
};
document.getElementById("btn-fermer-details").onclick = function () {
  modalDetails.close();
};
document.getElementById("btn-imprimer-details").onclick = function () {
  ouvrirVueImprimable(factureCourante);
};
document.getElementById("btn-retour-liste").onclick = fermerVueImprimable;
document.getElementById("btn-lancer-impression").onclick = function () {
  window.print();
};
champCommande.onchange = quandCommandeChange;
champHT.oninput = calculerMontants;
formFacture.onsubmit = enregistrerFacture;

function lancerPage() {
  tableau = Table.init({
    data: function () {
      return voir(KEYS.FACTURES);
    },
    columns: [
      { key: "numero", label: "Numéro" },
      { key: "clientNom", label: "Client" },
      {
        key: "commandeId",
        label: "Commande",
        format: function (f) { return "#" + f.commandeId; }
      },
      { key: "date", label: "Date" },
      {
        key: "montantHT",
        label: "Montant HT",
        format: function (f) { return formaterMAD(f.montantHT); }
      },
      {
        key: "tva",
        label: "TVA (20%)",
        format: function (f) { return formaterMAD(f.tva); }
      },
      {
        key: "montantTTC",
        label: "Total TTC",
        format: function (f) { return formaterMAD(f.montantTTC); }
      },
      { key: "statut", label: "Statut", badge: true }
    ],
    filters: ["statut", "clientNom"],
    csvFilename: "factures.csv",
    onView: voirDetails,
    onEdit: ouvrirModification,
    onDelete: supprimerFacture
  });

  mettreAJourResume();
}

demarrer("../data").then(lancerPage);
