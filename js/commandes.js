// ===== commandes.js — ÉTAPE 7 (Jour 7) : contrôle du stock + baisse du stock à la validation =====
// Tout le code de la page est dans cette fonction : elle démarre quand les données sont prêtes.
function lancerPage() {

  // Les éléments du panneau (écrits dans commandes.html)
  const formulaire = document.getElementById('f-commande');
  const listeClients = document.getElementById('clientId');
  const champDate = document.getElementById('date');
  const listeStatuts = document.getElementById('statut');
  const zoneLignes = document.getElementById('lignes');                  // NOUVEAU
  const affichageTotal = document.getElementById('total');               // NOUVEAU
  const boutonAjouterLigne = document.getElementById('ajouter-ligne');   // NOUVEAU
  const alerteStock = document.getElementById('alerte-stock');           // NOUVEAU : le cadre rouge "Stock insuffisant"
  const texteAlerte = document.getElementById('texte-alerte');           // NOUVEAU
  const messageErreur = document.getElementById('erreur-commande');
  const boutonValider = document.getElementById('bouton-valider');
  const boutonAnnuler = document.getElementById('annuler-modification');
  const dialogueDetails = document.getElementById('details-commande');
  let commandeModifiee = null;     // null = on CRÉE une commande ; sinon = la commande qu'on MODIFIE

  // ---------- 1. Petites fonctions utiles ----------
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
    filters: ['statut', 'client'],
    csvName: 'commandes',
    actions: { view: voirDetails, edit: ouvrirModification, remove: supprimerCommande }
  });

  // ---------- 3. NOUVEAU : les lignes de produits ----------

  // Ajoute UNE ligne : [liste des produits] [quantité] [prix] [✕]
  // "existante" sert seulement à la modification : on affiche la ligne sans pouvoir la changer.
  function ajouterLigne(existante) {
    // On fait une COPIE du modèle <template> écrit dans commandes.html
    const ligne = document.getElementById('modele-ligne').content.firstElementChild.cloneNode(true);
    const listeProduits = ligne.querySelector('.choix-produit');
    const champQuantite = ligne.querySelector('.quantite');

    // On remplit la liste déroulante avec tous les produits
    const optionVide = document.createElement('option');
    optionVide.value = '';
    optionVide.textContent = '— Choisir un produit —';
    listeProduits.appendChild(optionVide);
    const produits = Donnees.getAll(KEYS.PRODUITS);
    for (let i = 0; i < produits.length; i++) {
      const option = document.createElement('option');
      option.value = produits[i].id;
      option.textContent = produits[i].nom + ' (stock : ' + produits[i].stock + ')';
      listeProduits.appendChild(option);
    }

    ligne.dataset.prix = 0;                // le prix de CETTE ligne est gardé ici, dans la ligne elle-même
    if (existante) {                       // modification : on affiche la ligne, sans pouvoir la changer
      listeProduits.value = existante.produitId;
      champQuantite.value = existante.quantite;
      ligne.dataset.prix = existante.prixUnitaire;
      listeProduits.disabled = true;
      champQuantite.disabled = true;
      ligne.querySelector('.retirer').hidden = true;
    }

    // Quand on change de produit : on lit son prix, puis on recalcule le total
    listeProduits.onchange = function () {
      if (listeProduits.value === '') ligne.dataset.prix = 0;
      else ligne.dataset.prix = Donnees.getById(KEYS.PRODUITS, listeProduits.value).prix;
      calculerTotal();
    };
    champQuantite.oninput = calculerTotal;      // à chaque chiffre tapé, on recalcule
    ligne.querySelector('.retirer').onclick = function () {
      ligne.remove();                           // on enlève la ligne de la page
      calculerTotal();
    };
    zoneLignes.appendChild(ligne);
  }

  boutonAjouterLigne.onclick = function () {
    ajouterLigne(null);
    calculerTotal();
  };

  // Calcule le total EN DIRECT : on additionne (prix × quantité) de chaque ligne
  function calculerTotal() {
    let total = 0;
    const lignes = zoneLignes.querySelectorAll('.ligne-produit');
    for (let i = 0; i < lignes.length; i++) {
      const prix = Number(lignes[i].dataset.prix);
      const quantite = Number(lignes[i].querySelector('.quantite').value);
      lignes[i].querySelector('.prix-valeur').textContent = Outils.montant(prix);
      total += prix * quantite;
    }
    total = Math.round(total * 100) / 100;       // arrondi à 2 décimales
    affichageTotal.textContent = Outils.montant(total);

    // NOUVEAU : alerte de stock EN DIRECT (seulement quand on crée une commande)
    if (commandeModifiee === null) {
      const probleme = verifierStock(lireLignes());
      alerteStock.hidden = (probleme === '');              // le cadre rouge n'apparaît que s'il y a un problème
      texteAlerte.textContent = probleme;
    }
    return total;
  }

  // Lit les lignes du panneau et renvoie une liste [{ produitId, quantite, prixUnitaire }]
  function lireLignes() {
    const resultat = [];
    const lignes = zoneLignes.querySelectorAll('.ligne-produit');
    for (let i = 0; i < lignes.length; i++) {
      const idProduit = lignes[i].querySelector('.choix-produit').value;
      if (idProduit === '') continue;                      // ligne sans produit : on l'ignore
      resultat.push({
        produitId: Number(idProduit),
        quantite: Number(lignes[i].querySelector('.quantite').value),
        prixUnitaire: Number(lignes[i].dataset.prix)
      });
    }
    return resultat;
  }

  // ---------- 4. NOUVEAU : le stock ----------

  // Renvoie un message si le stock ne suffit pas, sinon un texte vide ''
  function verifierStock(lignes) {
    // D'abord, on compte la quantité TOTALE demandée pour chaque produit
    // (si le même produit est sur 2 lignes, on additionne : 1 + 2 = 3)
    const demande = {};                                    // exemple : { 3: 2, 4: 3 } = 2 du produit 3, 3 du produit 4
    for (let i = 0; i < lignes.length; i++) {
      const id = lignes[i].produitId;
      if (demande[id] === undefined) demande[id] = 0;
      demande[id] += lignes[i].quantite;
    }
    // Ensuite, pour chaque produit, on compare à son stock
    for (const id in demande) {
      const produit = Donnees.getById(KEYS.PRODUITS, id);
      if (demande[id] > produit.stock) {
        return produit.nom + ' : ' + produit.stock + ' en stock, ' + demande[id] + ' demandé(s).';
      }
    }
    return '';
  }

  // Diminue le stock de chaque produit commandé
  function diminuerStock(lignes) {
    for (let i = 0; i < lignes.length; i++) {
      const produit = Donnees.getById(KEYS.PRODUITS, lignes[i].produitId);       // on relit le produit
      Donnees.update(KEYS.PRODUITS, produit.id, { stock: produit.stock - lignes[i].quantite });   // ancien stock - quantité
    }
  }

  // ---------- 5. La liste déroulante des clients ----------
  function remplirListeClients(idChoisi) {
    listeClients.innerHTML = '';
    const optionVide = document.createElement('option');
    optionVide.value = '';
    optionVide.textContent = '— Choisir un client —';
    listeClients.appendChild(optionVide);
    const clients = Donnees.getAll(KEYS.CLIENTS);
    for (let i = 0; i < clients.length; i++) {
      const option = document.createElement('option');
      option.value = clients[i].id;
      option.textContent = clients[i].nom;
      listeClients.appendChild(option);
    }
    listeClients.value = idChoisi;
  }

  // ---------- 6. Le panneau en mode "création" ----------
  function remettreEnModeCreation() {
    commandeModifiee = null;
    document.getElementById('titre-commande').textContent = 'Nouvelle commande';
    boutonValider.textContent = 'Enregistrer la commande';
    boutonAnnuler.hidden = true;
    boutonAjouterLigne.hidden = false;                    // NOUVEAU
    messageErreur.textContent = '';
    remplirListeClients('');
    champDate.value = new Date().toISOString().slice(0, 10);
    listeStatuts.value = 'En attente';
    zoneLignes.innerHTML = '';                            // NOUVEAU : on efface les anciennes lignes
    ajouterLigne(null);                                   // NOUVEAU : et on met une première ligne vide
    calculerTotal();
  }
  document.getElementById('btn-ajouter').onclick = function () {
    remettreEnModeCreation();
    formulaire.scrollIntoView();
  };
  boutonAnnuler.onclick = remettreEnModeCreation;

  // ---------- 7. Modifier : client, date et statut modifiables ----------
  function ouvrirModification(ligneTableau) {
    const commande = Donnees.getById(KEYS.COMMANDES, ligneTableau.id);
    commandeModifiee = commande;
    document.getElementById('titre-commande').textContent = 'Modifier la commande ' + Outils.numeroCommande(commande.id, commande.date);
    boutonValider.textContent = 'Enregistrer';
    boutonAnnuler.hidden = false;
    boutonAjouterLigne.hidden = true;                     // NOUVEAU : on ne peut pas ajouter de produit en modification
    messageErreur.textContent = '';
    alerteStock.hidden = true;                            // NOUVEAU : pas de contrôle de stock en modification
    remplirListeClients(commande.clientId);
    champDate.value = commande.date;
    listeStatuts.value = commande.statut;
    zoneLignes.innerHTML = '';                            // NOUVEAU : on affiche les produits de la commande (non modifiables)
    for (let i = 0; i < commande.lignes.length; i++) ajouterLigne(commande.lignes[i]);
    calculerTotal();
    formulaire.scrollIntoView();
  }

  // ---------- 8. Enregistrer (création ou modification) avec validation ----------
  formulaire.onsubmit = function (evenement) {
    evenement.preventDefault();
    const clientId = Number(listeClients.value);
    const date = champDate.value;
    const statut = listeStatuts.value;

    if (clientId === 0) { messageErreur.textContent = 'Choisissez un client.'; return; }
    if (date === '') { messageErreur.textContent = 'La date est obligatoire.'; return; }

    // Modification : on change seulement le client, la date et le statut
    if (commandeModifiee !== null) {
      Donnees.update(KEYS.COMMANDES, commandeModifiee.id, { clientId: clientId, date: date, statut: statut });
      remettreEnModeCreation();
      tableau.refresh();
      return;
    }

    // NOUVEAU : création. On vérifie d'abord les produits.
    const lignes = lireLignes();
    if (lignes.length === 0) { messageErreur.textContent = 'Ajoutez au moins un produit.'; return; }
    for (let i = 0; i < lignes.length; i++) {
      if (!Number.isInteger(lignes[i].quantite) || lignes[i].quantite < 1) {
        messageErreur.textContent = 'La quantité doit être un nombre entier supérieur ou égal à 1.';
        return;
      }
    }

    // NOUVEAU : si le stock ne suffit pas, on REFUSE la commande
    if (verifierStock(lignes) !== '') { messageErreur.textContent = 'Stock insuffisant : corrigez les quantités.'; return; }

    // On enregistre la commande avec ses lignes et son total
    Donnees.save(KEYS.COMMANDES, { clientId: clientId, date: date, statut: statut, lignes: lignes, total: calculerTotal() });
    diminuerStock(lignes);                                 // NOUVEAU : le stock baisse à la validation
    remettreEnModeCreation();
    tableau.refresh();
  };

  // ---------- 9. Voir les détails ----------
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

  // ---------- 10. Supprimer avec confirmation ----------
  function supprimerCommande(ligneTableau) {
    if (typeof estAdmin === 'function' && !estAdmin()) {
      Table.afficherMessage('Action refusée', 'Seul un administrateur peut supprimer une commande.');
      return;
    }
    Table.confirmerSuppression(
      'Supprimer la commande',
      'Voulez-vous vraiment supprimer la commande ' + Outils.numeroCommande(ligneTableau.id, ligneTableau.date) + ' ? Cette action est irréversible.',
      function () {
        Donnees.remove(KEYS.COMMANDES, ligneTableau.id);
        tableau.refresh();
      }
    );
  }

  remettreEnModeCreation();
}

demarrer("../data").then(lancerPage);
