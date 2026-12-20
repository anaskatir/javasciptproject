// Variable globale pour pouvoir rafraîchir le tableau après chaque action
let tableau = null;

// Récupérer les éléments HTML de la page
const modalUtilisateur = document.getElementById("modal-utilisateur");
const modalTitre = document.getElementById("modal-titre");
const formUtilisateur = document.getElementById("form-utilisateur");
const champId = document.getElementById("utilisateur-id");
const champNom = document.getElementById("champ-nom");
const champEmail = document.getElementById("champ-email");
const champMdp = document.getElementById("champ-mdp");
const champRole = document.getElementById("champ-role");
const champStatut = document.getElementById("champ-statut");
const formErreur = document.getElementById("form-erreur");

const modalDetails = document.getElementById("modal-details");
const contenuDetails = document.getElementById("contenu-details");

// 1. Calculer le prochain ID disponible
function prochainId() {
  const liste = voir(KEYS.UTILISATEURS);
  let max = 0;
  for (let i = 0; i < liste.length; i++) {
    if (Number(liste[i].id) > max) {
      max = Number(liste[i].id);
    }
  }
  return max + 1;
}

// 2. Ouvrir la fenêtre pour AJOUTER un utilisateur
function ouvrirAjout() {
  if (typeof estAdmin === "function" && !estAdmin()) {
    Table.afficherMessage("Action refusée", "Seul un administrateur peut ajouter un utilisateur.");
    return;
  }
  modalTitre.textContent = "Ajouter un utilisateur";
  champId.value = "";
  champNom.value = "";
  champEmail.value = "";
  champMdp.value = "";
  champRole.value = "User";
  champStatut.value = "actif";
  formErreur.textContent = "";
  modalUtilisateur.showModal();
}

// 3. Ouvrir la fenêtre pour MODIFIER un utilisateur (pré-remplie)
function ouvrirModification(utilisateur) {
  if (typeof estAdmin === "function" && !estAdmin()) {
    Table.afficherMessage("Action refusée", "Seul un administrateur peut modifier un utilisateur.");
    return;
  }
  modalTitre.textContent = "Modifier l'utilisateur";
  champId.value = utilisateur.id;
  champNom.value = utilisateur.nom;
  champEmail.value = utilisateur.email;
  champMdp.value = utilisateur.motDePasse;
  champRole.value = utilisateur.role;
  champStatut.value = utilisateur.statut;
  formErreur.textContent = "";
  modalUtilisateur.showModal();
}

// 4. Afficher les DÉTAILS d'un utilisateur
function voirDetails(utilisateur) {
  contenuDetails.innerHTML =
    "<dt>ID</dt><dd>" + utilisateur.id + "</dd>" +
    "<dt>Nom</dt><dd>" + utilisateur.nom + "</dd>" +
    "<dt>Email</dt><dd>" + utilisateur.email + "</dd>" +
    "<dt>Rôle</dt><dd>" + utilisateur.role + "</dd>" +
    "<dt>Statut</dt><dd>" + utilisateur.statut + "</dd>";
  modalDetails.showModal();
}

// 5. SUPPRIMER un utilisateur (uniquement si Admin)
function supprimerUtilisateur(utilisateur) {
  // Contrôle des rôles : un User ne peut pas supprimer
  if (!estAdmin()) {
    Table.afficherMessage("Action refusée", "Seul un administrateur peut supprimer un utilisateur.");
    return;
  }

  // Empêcher de supprimer le compte actuellement connecté
  const session = getsession();
  if (session && String(session.id) === String(utilisateur.id)) {
    Table.afficherMessage("Action refusée", "Vous ne pouvez pas supprimer votre propre compte connecté.");
    return;
  }

  Table.confirmerSuppression(
    "Supprimer l'utilisateur",
    'Voulez-vous vraiment supprimer l\'utilisateur "' + utilisateur.nom + '" ? Cette action est irréversible.',
    function () {
      supprimer(KEYS.UTILISATEURS, utilisateur.id);
      tableau.refresh();
    }
  );
}

// 6. Enregistrer le formulaire (Ajout ou Modification)
function enregistrerUtilisateur(event) {
  event.preventDefault();
  if (typeof estAdmin === "function" && !estAdmin()) {
    Table.afficherMessage("Action refusée", "Seul un administrateur peut gérer les utilisateurs.");
    return;
  }

  const nom = champNom.value.trim();
  const email = champEmail.value.trim().toLowerCase();
  const mdp = champMdp.value.trim();
  const role = champRole.value;
  const statut = champStatut.value;
  const idModif = champId.value;

  // Vérifications simples
  if (nom === "" || email === "" || mdp === "") {
    formErreur.textContent = "Veuillez remplir tous les champs obligatoires.";
    return;
  }
  if (email.indexOf("@") === -1) {
    formErreur.textContent = "Veuillez entrer une adresse email valide.";
    return;
  }
  if (mdp.length < 4) {
    formErreur.textContent = "Le mot de passe doit contenir au moins 4 caractères.";
    return;
  }

  // Vérifier si l'email existe déjà chez un autre utilisateur
  const liste = voir(KEYS.UTILISATEURS);
  for (let i = 0; i < liste.length; i++) {
    const memeEmail = liste[i].email.toLowerCase() === email;
    const autreCompte = String(liste[i].id) !== String(idModif);
    if (memeEmail && autreCompte) {
      formErreur.textContent = "Cet email est déjà utilisé.";
      return;
    }
  }

  if (idModif === "") {
    // Cas AJOUT
    const nouvelUtilisateur = {
      id: prochainId(),
      nom: nom,
      email: email,
      motDePasse: mdp,
      role: role,
      statut: statut
    };
    ajouter(KEYS.UTILISATEURS, nouvelUtilisateur);
  } else {
    // Cas MODIFICATION
    modifier(KEYS.UTILISATEURS, idModif, {
      nom: nom,
      email: email,
      motDePasse: mdp,
      role: role,
      statut: statut
    });
  }

  modalUtilisateur.close();
  tableau.refresh();
}

// 7. Brancher les boutons et lancer le tableau
const btnAjouter = document.getElementById("btn-ajouter");
if (btnAjouter) {
  if (typeof estAdmin === "function" && !estAdmin()) {
    btnAjouter.hidden = true;
  } else {
    btnAjouter.onclick = ouvrirAjout;
  }
}
document.getElementById("btn-annuler").onclick = function () {
  modalUtilisateur.close();
};
document.getElementById("btn-fermer-details").onclick = function () {
  modalDetails.close();
};
formUtilisateur.onsubmit = enregistrerUtilisateur;

function lancerPage() {
  tableau = Table.init({
    data: function () {
      return voir(KEYS.UTILISATEURS);
    },
    columns: [
      { key: "id", label: "ID" },
      { key: "nom", label: "Nom complet" },
      { key: "email", label: "Email" },
      { key: "role", label: "Rôle" },
      { key: "statut", label: "Statut" }
    ],
    filters: ["role", "statut"],
    csvFilename: "utilisateurs.csv",
    onView: voirDetails,
    onEdit: ouvrirModification,
    onDelete: supprimerUtilisateur
  });
}

demarrer("../data").then(lancerPage);
