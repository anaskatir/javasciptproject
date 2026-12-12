// ===== clients.js — ÉTAPE 3 : le tableau complet (CSV + boutons) =====
function lancerPage() {
  Table.init({
    data: function () { return voir(KEYS.CLIENTS); },     // voir() vient de storage.js (Anas)
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'nom', label: 'Nom complet' },
      { key: 'email', label: 'Email' },
      { key: 'telephone', label: 'Téléphone' },
      { key: 'ville', label: 'Ville' },
      { key: 'dateInscription', label: "Date d'inscription", format: function (client) { return Outils.date(client.dateInscription); } },
      { key: 'statut', label: 'Statut', badge: true }
    ],
    filters: ['ville', 'statut'],
    csvName: 'clients',                                   // NOUVEAU : le fichier s'appellera clients.csv
    actions: { view: voirClient, edit: modifierClient, remove: supprimerClient }    // NOUVEAU : les 3 boutons
  });
}

// POUR L'INSTANT (Jour 3) les boutons affichent seulement un message pour prouver qu'ils marchent.
// Au Jour 4, on remplacera ces 3 fonctions par les vraies fenêtres (détails, formulaire, suppression).
function voirClient(client) { alert('Voir les détails de : ' + client.nom); }
function modifierClient(client) { alert('Modifier : ' + client.nom); }
function supprimerClient(client) { alert('Supprimer : ' + client.nom); }

demarrer("../data").then(lancerPage);
