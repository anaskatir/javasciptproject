// ===== donnees.js — Mohammed =====
// Pont entre MON code et le storage.js d'Anas.
// storage.js fournit : KEYS, demarrer("data") et voir(cle) (lire une liste).
// Ici j'ajoute seulement ce qui manque pour mes pages : trouver par id, ajouter, modifier, supprimer.
// Si Anas a déjà ses propres fonctions pour ça, on les branche ICI (un seul endroit à changer).

// Vérifie que voir() relit bien ce qu'on vient d'écrire.
// Si ce n'est pas le cas, c'est que storage.js ne lit pas le localStorage comme prévu.
function verifierEcriture(cle, liste) {
  if (voir(cle).length !== liste.length) {
    alert("Attention : storage.js ne relit pas les données que je viens d'enregistrer. Envoie le contenu de storage.js à Mohammed pour adapter donnees.js.");
  }
}

const Donnees = {
  getAll: function (cle) {
    return voir(cle);
  },

  getById: function (cle, id) {
    const liste = voir(cle);
    for (let i = 0; i < liste.length; i++) {
      if (liste[i].id === Number(id)) return liste[i];
    }
    return null;
  },

  // Ajoute un élément avec un nouvel id (le plus grand id + 1)
  save: function (cle, element) {
    const liste = voir(cle);
    let plusGrandId = 0;
    for (let i = 0; i < liste.length; i++) {
      if (liste[i].id > plusGrandId) plusGrandId = liste[i].id;
    }
    element.id = plusGrandId + 1;
    liste.push(element);
    localStorage.setItem(cle, JSON.stringify(liste));
    verifierEcriture(cle, liste);
    return element;
  },

  // Modifie les champs donnés d'un élément
  update: function (cle, id, changements) {
    const liste = voir(cle);
    for (let i = 0; i < liste.length; i++) {
      if (liste[i].id === Number(id)) Object.assign(liste[i], changements);
    }
    localStorage.setItem(cle, JSON.stringify(liste));
  },

  // Supprime un élément
  remove: function (cle, id) {
    const liste = voir(cle);
    const resultat = [];
    for (let i = 0; i < liste.length; i++) {
      if (liste[i].id !== Number(id)) resultat.push(liste[i]);
    }
    localStorage.setItem(cle, JSON.stringify(resultat));
    verifierEcriture(cle, resultat);
  }
};
