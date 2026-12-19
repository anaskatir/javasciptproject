// ===== outils.js : petites fonctions pour bien afficher les dates et les montants =====
const Outils = {
  // "2026-03-15" devient "15/03/2026"
  date: function (iso) {
    const morceaux = iso.split('-');
    return morceaux[2] + '/' + morceaux[1] + '/' + morceaux[0];
  },
  // 13400 devient "13 400 MAD"
  montant: function (nombre) {
    return Number(nombre).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' MAD';
  },
  // commande n°7 du 2026-03-15 devient "CMD-2026-007"
  numeroCommande: function (id, date) {
    return 'CMD-' + date.slice(0, 4) + '-' + String(id).padStart(3, '0');
  }
};
