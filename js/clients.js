// ===== clients.js — ÉTAPE 4 (Jour 4) : CRUD Clients complet ===== 
// Tout le code de la page est dans cette fonction : elle démarre quand les données sont prêtes (voir la dernière ligne).
function lancerPage() {

  const dialogueFormulaire = document.getElementById('form-client');
  const formulaire = document.getElementById('f-client');
  const dialogueDetails = document.getElementById('details-client');
  const messageErreur = document.getElementById('erreur-client');
  let clientModifie = null;      // null = on AJOUTE un client ; sinon = le client qu'on MODIFIE

  // ---------- 1. Le tableau (via table.js) ----------
  const tableau = Table.init({
    data: function () { return Donnees.getAll(KEYS.CLIENTS); },
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'nom', label: 'Nom complet' },
      { key: 'email', label: 'Email' },
      { key: 'telephone', label: 'Téléphone' },
      { key: 'ville', label: 'Ville' },
      { key: 'dateInscription', label: "Date d'inscription", format: function (client) { return Outils.date(client.dateInscription); } },
      { key: 'statut', label: 'Statut', badge: true }
    ],
    filters: ['ville', 'statut'],                     // les 2 filtres
    csvName: 'clients',
    actions: { view: voirDetails, edit: ouvrirModification, remove: supprimerClient }
  });

  // ---------- 2. Ajouter ----------
  document.getElementById('btn-ajouter').onclick = function () {
    clientModifie = null;
    formulaire.reset();
    messageErreur.textContent = '';
    document.getElementById('titre-client').textContent = 'Nouveau client';
    dialogueFormulaire.showModal();
  };

  // ---------- 3. Modifier : le formulaire est prérempli ----------
  function ouvrirModification(client) {
    clientModifie = client;
    messageErreur.textContent = '';
    document.getElementById('titre-client').textContent = 'Modifier le client';
    formulaire.elements.nom.value = client.nom;
    formulaire.elements.email.value = client.email;
    formulaire.elements.telephone.value = client.telephone;
    formulaire.elements.ville.value = client.ville;
    formulaire.elements.statut.value = client.statut;
    dialogueFormulaire.showModal();
  }

  // ---------- 4. Enregistrer (ajout ou modification) avec validation ----------
  formulaire.onsubmit = function (evenement) {
    evenement.preventDefault();                       // empêche le rechargement de la page

    const nom = formulaire.elements.nom.value.trim();
    const email = formulaire.elements.email.value.trim();
    const telephone = formulaire.elements.telephone.value.trim();
    const ville = formulaire.elements.ville.value.trim();
    const statut = formulaire.elements.statut.value;

    // Validation : on s'arrête au premier problème et on affiche un message
    if (nom.length < 2) { messageErreur.textContent = 'Le nom doit contenir au moins 2 caractères.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { messageErreur.textContent = 'Email invalide (exemple : nom@mail.com).'; return; }
    if (!/^0[5-7][0-9]{8}$/.test(telephone)) { messageErreur.textContent = 'Téléphone invalide : 10 chiffres, par exemple 0612345678.'; return; }
    if (ville === '') { messageErreur.textContent = 'La ville est obligatoire.'; return; }

    if (clientModifie === null) {
      const aujourdhui = new Date().toISOString().slice(0, 10);
      Donnees.save(KEYS.CLIENTS, { nom: nom, email: email, telephone: telephone, ville: ville, dateInscription: aujourdhui, statut: statut });
    } else {
      Donnees.update(KEYS.CLIENTS, clientModifie.id, { nom: nom, email: email, telephone: telephone, ville: ville, statut: statut });
    }
    dialogueFormulaire.close();
    tableau.refresh();
  };
  document.getElementById('annuler-client').onclick = function () { dialogueFormulaire.close(); };

  // ---------- 5. Voir les détails ----------
  function voirDetails(client) {
    document.getElementById('d-nom').textContent = client.nom;
    document.getElementById('d-email').textContent = client.email;
    document.getElementById('d-telephone').textContent = client.telephone;
    document.getElementById('d-ville').textContent = client.ville;
    document.getElementById('d-date').textContent = Outils.date(client.dateInscription);
    document.getElementById('d-statut').textContent = client.statut;
    dialogueDetails.showModal();
  }
  document.getElementById('fermer-details').onclick = function () { dialogueDetails.close(); };

  // ---------- 6. Supprimer avec confirmation ----------
  function supprimerClient(client) {
    if (typeof estAdmin === 'function' && !estAdmin()) {
      Table.afficherMessage('Action refusée', 'Seul un administrateur peut supprimer un client.');
      return;
    }
    Table.confirmerSuppression(
      'Supprimer le client',
      'Voulez-vous vraiment supprimer le client "' + client.nom + '" ? Cette action est irréversible.',
      function () {
        Donnees.remove(KEYS.CLIENTS, client.id);
        tableau.refresh();
      }
    );
  }
}

demarrer("../data").then(lancerPage);   // demarrer() vient de storage.js (Anas)
