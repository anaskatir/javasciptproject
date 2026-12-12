// ===== charts.js — partie Mohammed =====
// 1 KPI (Commandes en attente) + 2 graphiques (Commandes par statut, Nouveaux clients par mois).
// Le KPI "Total clients" est déjà dans le dashboard d'Anas : c'est sa carte "Clients".
// Cette fonction s'appelle quand les données sont prêtes (voir dashboard.html).

function dessinerPartieMohammed() {
    const clients = voir(KEYS.CLIENTS);
    const commandes = voir(KEYS.COMMANDES);

    // KPI : Commandes en attente = nombre de commandes dont le statut est "En attente"
    let nbEnAttente = 0;
    for (let i = 0; i < commandes.length; i++) {
        if (commandes[i].statut === 'En attente') nbEnAttente++;
    }
    document.getElementById('kpi-attente').textContent = nbEnAttente;

    // Graphique : Commandes par statut (anneau) = nombre de commandes pour chaque statut
    const statuts = ['En attente', 'Validée', 'Expédiée', 'Livrée', 'Annulée'];
    const couleurs = ['#f5c242', '#4cc38a', '#a78bfa', '#5b8def', '#f26d6d'];
    const nbParStatut = [0, 0, 0, 0, 0];
    for (let i = 0; i < commandes.length; i++) {
        const position = statuts.indexOf(commandes[i].statut);
        if (position !== -1) nbParStatut[position]++;
    }
    new Chart(document.getElementById('graphique-statuts'), {
        type: 'doughnut',
        data: { labels: statuts, datasets: [{ data: nbParStatut, backgroundColor: couleurs }] },
        options: { responsive: true, maintainAspectRatio: false, cutout: '55%', plugins: { legend: { position: 'right' } } }
    });

    // Graphique : Nouveaux clients par mois (barres + courbe) = clients inscrits chaque mois
    const ANNEE = 2026;
    const nomsMois = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    const nbParMois = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];          // un nombre par mois, de janvier à décembre
    for (let i = 0; i < clients.length; i++) {
        const date = clients[i].dateInscription;                         // exemple : "2026-03-15"
        if (Number(date.slice(0, 4)) === ANNEE) {
            const numeroMois = Number(date.slice(5, 7));                   // 3 pour mars
            nbParMois[numeroMois - 1]++;
        }
    }
    new Chart(document.getElementById('graphique-clients'), {
        type: 'bar',
        data: {
            labels: nomsMois,
            datasets: [
                { type: 'bar', data: nbParMois, backgroundColor: '#e0e9fc', borderColor: '#5b8def', borderWidth: 1 },
                { type: 'line', data: nbParMois, borderColor: '#5b8def', backgroundColor: '#5b8def', tension: 0.3 }
            ]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
}