function lancerPage() {
  Table.init({
    data: function () { return voir(KEYS.CLIENTS); },     // voir() vient de storage.js (Anas)
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'nom', label: 'Nom complet' },
      { key: 'email', label: 'Email' },
      { key: 'telephone', label: 'Téléphone' },
      { key: 'ville', label: 'Ville' },
      { key: 'dateInscription', label: "Date d'inscription" },
      { key: 'statut', label: 'Statut' }
    ],
    filters: ['ville', 'statut']                          // NOUVEAU : les 2 filtres
  });
}

// demarrer() vient aussi de storage.js : elle charge les données, puis on lance la page
demarrer("../data").then(lancerPage);
