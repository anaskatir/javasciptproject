// ===== commandes.js — ÉTAPE 5 (Jour 5) : début du CRUD Commandes =====

// Tout le code de la page est dans cette fonction : elle démarre quand les données sont prêtes.
function lancerPage() {

  // Les éléments du panneau (écrits dans commandes.html)
  const formulaire = document.getElementById('f-commande');
  const listeClients = document.getElementById('clientId');
  const champDate = document.getElementById('date');
  const listeStatuts = document.getElementById('statut');
  const messageErreur = document.getElementById('erreur-commande');
  const boutonValider = document.getElementById('bouton-valider');
  const boutonAnnuler = document.getElementById('annuler-modification');
  const dialogueDetails = document.getElementById('details-commande');
  let commandeModifiee = null;     // null = on CRÉE une commande ; sinon = la commande qu'on MODIFIE

  // ---------- 1. Petites fonctions utiles ----------
  // Une commande ne contient que clientId : on retrouve le NOM du client avec cette fonction
  function nomClient(id) {
    const client = Donnees.getById(KEYS.CLIENTS, id);
    if (client) return client.nom;
    return '(client supprimé)';
  }

  function nomProduit(id) {
    const produit = Donnees.getById(KEYS.PRODUITS, id);
    if (produit) return produit.nom;
    return '(produit supprimé)';
  }

  // ---------- 2. Le tableau (via table.js) ----------
  // Le tableau reçoit des lignes simples : on remplace clientId par le nom du client
  function lignesDuTableau() {
    const commandes = Donnees.getAll(KEYS.COMMANDES);
    const lignes = [];
    for (let i = 0; i < commandes.length; i++) {
      let nbArticles = 0;
      for (let j = 0; j < commandes[i].lignes.length; j++) nbArticles += commandes[i].lignes[j].quantite;
      lignes.push({
        id: commandes[i].id,
        client: nomClient(commandes[i].clientId),
        date: commandes[i].date,
        articles: nbArticles,
        statut: commandes[i].statut,
        total: commandes[i].total
      });
    }
    return lignes;
  }

  const tableau = Table.init({
    data: lignesDuTableau,
    columns: [
      { key: 'id', label: 'N° Commande', format: function (l) { return Outils.numeroCommande(l.id, l.date); } },
      { key: 'client', label: 'Client' },
      { key: 'date', label: 'Date', format: function (l) { return Outils.date(l.date); } },
      { key: 'articles', label: 'Articles', format: function (l) { return l.articles + (l.articles > 1 ? ' articles' : ' article'); } },
      { key: 'statut', label: 'Statut', badge: true },
      { key: 'total', label: 'Total', format: function (l) { return Outils.montant(l.total); } }
    ],
    filters: ['statut', 'client'],                    // les 2 filtres
    csvName: 'commandes',
    actions: { view: voirDetails, edit: ouvrirModification, remove: supprimerCommande }
  });

  // ---------- 3. La liste déroulante des clients (c'est la "sélection clientId") ----------
  function remplirListeClients(idChoisi) {
    listeClients.innerHTML = '';
    const optionVide = document.createElement('option');
    optionVide.value = '';
    optionVide.textContent = '— Choisir un client —';
    listeClients.appendChild(optionVide);

    const clients = Donnees.getAll(KEYS.CLIENTS);
    for (let i = 0; i < clients.length; i++) {
      const option = document.createElement('option');
      option.value = clients[i].id;                   // ce qu'on enregistre : l'id du client
      option.textContent = clients[i].nom;            // ce qu'on voit : son nom
      listeClients.appendChild(option);
    }
    listeClients.value = idChoisi;
  }

  // ---------- 4. Le panneau en mode "création" ----------
  function remettreEnModeCreation() {
    commandeModifiee = null;
    document.getElementById('titre-commande').textContent = 'Nouvelle commande';
    boutonValider.textContent = 'Enregistrer la commande';
    boutonAnnuler.hidden = true;
    messageErreur.textContent = '';
    remplirListeClients('');
    champDate.value = new Date().toISOString().slice(0, 10);       // la date d'aujourd'hui
    listeStatuts.value = 'En attente';
  }
  document.getElementById('btn-ajouter').onclick = function () {
    remettreEnModeCreation();
    formulaire.scrollIntoView();
  };
  boutonAnnuler.onclick = remettreEnModeCreation;

  // ---------- 5. Modifier : le panneau est prérempli (client, date, statut) ----------
  function ouvrirModification(ligneTableau) {
    const commande = Donnees.getById(KEYS.COMMANDES, ligneTableau.id);
    commandeModifiee = commande;
    document.getElementById('titre-commande').textContent = 'Modifier la commande ' + Outils.numeroCommande(commande.id, commande.date);
    boutonValider.textContent = 'Enregistrer';
    boutonAnnuler.hidden = false;
    messageErreur.textContent = '';
    remplirListeClients(commande.clientId);
    champDate.value = commande.date;
    listeStatuts.value = commande.statut;
    formulaire.scrollIntoView();
  }

  // ---------- 6. Enregistrer (création ou modification) avec validation ----------
  formulaire.onsubmit = function (evenement) {
    evenement.preventDefault();
    const clientId = Number(listeClients.value);       // "" devient 0 : pas de client choisi
    const date = champDate.value;
    const statut = listeStatuts.value;

    if (clientId === 0) { messageErreur.textContent = 'Choisissez un client.'; return; }
    if (date === '') { messageErreur.textContent = 'La date est obligatoire.'; return; }

    if (commandeModifiee === null) {
      // POUR L'INSTANT une nouvelle commande n'a pas encore de produits : lignes vide et total 0.
      // À l'étape 6, on ajoutera les produits et le calcul du total.
      Donnees.save(KEYS.COMMANDES, { clientId: clientId, date: date, statut: statut, lignes: [], total: 0 });
    } else {
      Donnees.update(KEYS.COMMANDES, commandeModifiee.id, { clientId: clientId, date: date, statut: statut });
    }
    remettreEnModeCreation();
    tableau.refresh();
  };

  // ---------- 7. Voir les détails ----------
  function voirDetails(ligneTableau) {
    const commande = Donnees.getById(KEYS.COMMANDES, ligneTableau.id);
    document.getElementById('d-numero').textContent = Outils.numeroCommande(commande.id, commande.date);
    document.getElementById('d-client').textContent = nomClient(commande.clientId);
    document.getElementById('d-date').textContent = Outils.date(commande.date);
    document.getElementById('d-statut').textContent = commande.statut;
    const liste = document.getElementById('d-lignes');
    liste.innerHTML = '';
    for (let i = 0; i < commande.lignes.length; i++) {
      const l = commande.lignes[i];
      const element = document.createElement('li');
      element.textContent = nomProduit(l.produitId) + ' — ' + l.quantite + ' × ' + Outils.montant(l.prixUnitaire);
      liste.appendChild(element);
    }
    document.getElementById('d-total').textContent = Outils.montant(commande.total);
    dialogueDetails.showModal();
  }
  document.getElementById('fermer-details').onclick = function () { dialogueDetails.close(); };

  // ---------- 8. Supprimer avec confirmation ----------
  function supprimerCommande(ligneTableau) {
    if (confirm('Supprimer la commande ' + Outils.numeroCommande(ligneTableau.id, ligneTableau.date) + ' ?')) {
      Donnees.remove(KEYS.COMMANDES, ligneTableau.id);
      tableau.refresh();
    }
  }

  remettreEnModeCreation();          // état de départ du panneau
}

// demarrer() vient de storage.js (Anas) : elle charge les données, puis on lance la page
demarrer("../data").then(lancerPage);
