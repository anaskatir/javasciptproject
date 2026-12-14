// ===== charts.js — partie Mohammed (adaptée à la palette Émeraude & Crème) =====

function dessinerPartieMohammed() {
    const clients = voir(KEYS.CLIENTS);
    const commandes = voir(KEYS.COMMANDES);

    // KPI : Commandes en attente = nombre de commandes dont le statut est "En attente"
    let nbEnAttente = 0;
    for (let i = 0; i < commandes.length; i++) {
        if (commandes[i].statut === 'En attente') nbEnAttente++;
    }
    document.getElementById('kpi-attente').textContent = nbEnAttente;

    // Section : Cartes sombres "Commandes par statut"
    afficherCartesStatuts();

    // Graphique : Nouveaux clients par mois (barres sauge + courbe vert forêt)
    const ANNEE = 2026;
    const nomsMois = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    const nbParMois = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < clients.length; i++) {
        const date = clients[i].dateInscription;
        if (Number(date.slice(0, 4)) === ANNEE) {
            const numeroMois = Number(date.slice(5, 7));
            nbParMois[numeroMois - 1]++;
        }
    }
    new Chart(document.getElementById('graphique-clients'), {
        type: 'bar',
        data: {
            labels: nomsMois,
            datasets: [
                {
                    type: 'bar',
                    data: nbParMois,
                    backgroundColor: 'rgba(0, 128, 96, 0.22)',
                    borderColor: '#008060',
                    borderWidth: 1,
                    borderRadius: 6
                },
                {
                    type: 'line',
                    data: nbParMois,
                    borderColor: '#132A13',
                    backgroundColor: '#132A13',
                    tension: 0.3,
                    pointRadius: 2.5
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { display: false }, ticks: { color: '#4A635B', font: { size: 10 } } },
                y: { beginAtZero: true, grid: { color: 'rgba(19, 42, 19, 0.08)' }, ticks: { color: '#4A635B', font: { size: 10 } } }
            }
        }
    });
}


// ===== Cartes sombres "Commandes par statut" (Style Trading / PnL) =====

function afficherCartesStatuts() {
    const commandes = voir(KEYS.COMMANDES);
    const grille = document.getElementById('grille-statuts');
    const elTotal = document.getElementById('statuts-total');

    const totalCommandes = commandes.length;
    if (elTotal) elTotal.textContent = totalCommandes.toLocaleString('fr-FR');
    if (!grille) return;

    // Configuration des 5 statuts
    const listeStatuts = [
        { nom: 'Livrée', badge: 'Terminé', halo: 'halo-vert', couleur: '#4ADE80', pastille: '#22C55E', fleche: '↗', signe: '+' },
        { nom: 'Validée', badge: 'Confirmée', halo: 'halo-vert', couleur: '#4ADE80', pastille: '#22C55E', fleche: '↗', signe: '+' },
        { nom: 'Expédiée', badge: 'En cours', halo: 'halo-vert', couleur: '#4ADE80', pastille: '#10B981', fleche: '↗', signe: '+' },
        { nom: 'En attente', badge: 'À traiter', halo: 'halo-olive', couleur: '#84CC16', pastille: '#84CC16', fleche: '→', signe: '' },
        { nom: 'Annulée', badge: 'Annulé', halo: 'halo-rouge', couleur: '#F97316', pastille: '#F97316', fleche: '↘', signe: '-' }
    ];

    // Compter le nombre de commandes et additionner les montants par statut
    const comptes = [0, 0, 0, 0, 0];
    const montants = [0, 0, 0, 0, 0];

    for (let i = 0; i < commandes.length; i++) {
        for (let s = 0; s < listeStatuts.length; s++) {
            if (commandes[i].statut === listeStatuts[s].nom) {
                comptes[s]++;
                montants[s] += Number(commandes[i].total) || 0;
                break;
            }
        }
    }

    // Générer les 5 cartes sombres dans la grille
    grille.innerHTML = '';
    for (let s = 0; s < listeStatuts.length; s++) {
        const st = listeStatuts[s];
        const nb = comptes[s];
        const montant = Math.round(montants[s]).toLocaleString('fr-FR');
        const pourcentage = totalCommandes > 0 ? Math.round((nb / totalCommandes) * 100) : 0;

        const carte = document.createElement('div');
        carte.className = 'carte-statut-sombre ' + st.halo;
        carte.innerHTML =
            // 1. Ligne du haut : Meta & Badge
            '<div class="flex items-center justify-between gap-2 mb-4">' +
                '<span class="text-xs text-gray-400">Mis à jour aujourd\'hui</span>' +
                '<span class="bg-white/10 text-gray-200 text-xs rounded-md px-2.5 py-1">' + st.badge + '</span>' +
            '</div>' +

            // 2. Ligne centrale : Statut + Gros pourcentage fléché
            '<div class="flex items-center justify-between gap-2">' +
                '<div>' +
                    '<div class="flex items-center gap-2">' +
                        '<span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: ' + st.pastille + ';"></span>' +
                        '<h3 class="text-lg font-bold text-white uppercase tracking-wide">' + st.nom + '</h3>' +
                    '</div>' +
                    '<p class="text-xs text-gray-400 mt-0.5">Sur ' + totalCommandes + ' cmd</p>' +
                '</div>' +
                '<div class="text-right">' +
                    '<div class="text-3xl font-bold font-mono leading-none" style="color: ' + st.couleur + ';">' + st.fleche + ' ' + pourcentage + '%</div>' +
                    '<p class="text-xs font-mono mt-1" style="color: ' + st.couleur + ';">' + st.signe + nb + ' commandes</p>' +
                '</div>' +
            '</div>' +

            // 3. Ligne du bas : 2 colonnes de données
            '<div class="mt-5 pt-3 border-t border-white/10 grid grid-cols-2 gap-4">' +
                '<div>' +
                    '<p class="text-[10px] uppercase tracking-wider text-gray-500">NOMBRE</p>' +
                    '<p class="text-sm font-mono font-semibold text-white mt-0.5">' + nb + ' CMD</p>' +
                '</div>' +
                '<div>' +
                    '<p class="text-[10px] uppercase tracking-wider text-gray-500">MONTANT TOTAL</p>' +
                    '<p class="text-sm font-mono font-semibold text-white mt-0.5">' + montant + ' MAD</p>' +
                '</div>' +
            '</div>';

        grille.appendChild(carte);
    }
}


// ===== charts.js — partie Anas (Thème Émeraude & Crème) =====

let chartRevenus = null;
let indexActif = 0;
let timerCarrousel = null;
let indexArticleActif = 0;
let categorieArticleActive = 'tous';

const IMAGES_TOP_ARTICLES = {
    5: 'assets/images/produits/asus-expertbook-b5.png',
    29: 'assets/images/produits/intel-core-i7-14700k.png',
    36: 'assets/images/produits/noctua-nh-d15.png',
    23: 'assets/images/produits/lacie-rugged-mini-4to.png',
    24: 'assets/images/produits/crucial-16go-ddr5.png'
};

const IMAGE_SECOURS_ARTICLE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' rx='18' fill='%23EAE4D3'/%3E%3Cpath d='M60 26L28 43v34l32 17 32-17V43L60 26z' fill='none' stroke='%230D3B2E' stroke-width='5' stroke-linejoin='round'/%3E%3Cpath d='M28 43l32 17 32-17M60 60v34' fill='none' stroke='%23008060' stroke-width='5' stroke-linejoin='round'/%3E%3C/svg%3E";

function formatMAD(nombre) {
    return Math.round(nombre).toLocaleString('fr-FR') + ' MAD';
}

function formatNombre(nombre) {
    return Math.round(nombre).toLocaleString('fr-FR');
}

function dessinerPartieAnas() {
    const factures = voir(KEYS.FACTURES);
    const commandes = voir(KEYS.COMMANDES);
    const produits = voir(KEYS.PRODUITS);
    const clients = voir(KEYS.CLIENTS);

    const nomsMois = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

    // 1. Calcul des KPIs Revenus à partir des factures
    let totalRevenus = 0;
    let totalPaye = 0;
    let totalImpaye = 0;
    let nbImpayees = 0;
    const revenusParMois = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

    for (let i = 0; i < factures.length; i++) {
        const f = factures[i];
        const montant = Number(f.montantTTC) || 0;
        totalRevenus += montant;

        if (f.statut === 'Payee' || f.statut === 'Payée') {
            totalPaye += montant;
        } else if (f.statut !== 'Annulee' && f.statut !== 'Annulée') {
            totalImpaye += montant;
            nbImpayees++;
        }

        // Additionner les revenus par mois pour l'année 2026
        if (f.date && Number(f.date.slice(0, 4)) === 2026) {
            const mois = Number(f.date.slice(5, 7));
            if (mois >= 1 && mois <= 12) {
                revenusParMois[mois - 1] += Math.round(montant);
            }
        }
    }

    // Taux de factures payées et dernier mois actif
    const pourcentagePaye = totalRevenus > 0 ? Math.round((totalPaye / totalRevenus) * 100) : 0;
    let dernierMoisIndex = 0;
    for (let m = 0; m < 12; m++) {
        if (revenusParMois[m] > 0) dernierMoisIndex = m;
    }

    // Panier moyen des commandes
    let totalCommandes = 0;
    for (let i = 0; i < commandes.length; i++) {
        totalCommandes += Number(commandes[i].total) || 0;
    }
    const panierMoyen = commandes.length > 0 ? totalCommandes / commandes.length : 0;

    // Compter les produits en alerte de stock (stock <= seuilAlerte)
    let nbRupture = 0;
    for (let i = 0; i < produits.length; i++) {
        if (Number(produits[i].stock) <= Number(produits[i].seuilAlerte)) {
            nbRupture++;
        }
    }

    // Remplir les KPIs dans les cartes Boarding Pass et la colonne latérale
    document.getElementById('kpi-revenus').textContent = formatNombre(totalRevenus);
    document.getElementById('badge-payees-pct').textContent = '+' + pourcentagePaye + '%';
    document.getElementById('kpi-revenus-payes').textContent = formatNombre(totalPaye);
    document.getElementById('kpi-revenus-attente').textContent = formatMAD(totalImpaye);
    document.getElementById('kpi-panier-moyen').textContent = formatNombre(panierMoyen);
    document.getElementById('kpi-rupture').textContent = nbRupture;
    document.getElementById('kpi-revenus-mois').textContent = formatNombre(revenusParMois[dernierMoisIndex]);
    document.getElementById('badge-mois-label').textContent = nomsMois[dernierMoisIndex];
    document.getElementById('kpi-factures-impayees').textContent = nbImpayees;

    // 2. Graphique barres verticales "Aperçu mensuel" (#graphique-revenus) avec filtre période
    function dessinerBarresRevenus(periode) {
        let debut = 0;
        let fin = 12;
        if (periode === 's1') {
            debut = 0;
            fin = 6;
        } else if (periode === 's2') {
            debut = 6;
            fin = 12;
        }

        const labelsPeriode = nomsMois.slice(debut, fin);
        const valeursPeriode = revenusParMois.slice(debut, fin);

        // Mettre le mois le plus élevé en vert forêt #132A13, les autres en sauge clair #A7C4B5
        let maxVal = 0;
        for (let i = 0; i < valeursPeriode.length; i++) {
            if (valeursPeriode[i] > maxVal) maxVal = valeursPeriode[i];
        }

        const couleursBarres = [];
        for (let i = 0; i < valeursPeriode.length; i++) {
            if (valeursPeriode[i] === maxVal && maxVal > 0) {
                couleursBarres.push('#132A13');
            } else {
                couleursBarres.push('#A7C4B5');
            }
        }

        if (chartRevenus) chartRevenus.destroy();
        chartRevenus = new Chart(document.getElementById('graphique-revenus'), {
            type: 'bar',
            data: {
                labels: labelsPeriode,
                datasets: [{
                    label: 'Revenus TTC (MAD)',
                    data: valeursPeriode,
                    backgroundColor: couleursBarres,
                    borderRadius: 8,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false }, ticks: { color: '#4A635B', font: { size: 10 } } },
                    y: { beginAtZero: true, grid: { color: 'rgba(19, 42, 19, 0.08)' }, ticks: { color: '#4A635B', font: { size: 10 } } }
                }
            }
        });
    }

    dessinerBarresRevenus('annee');
    const selectPeriode = document.getElementById('filtre-periode-revenus');
    if (selectPeriode) {
        selectPeriode.onchange = function () {
            dessinerBarresRevenus(selectPeriode.value);
        };
    }

    // 2b. Vitrine Podium "Top Articles"
    afficherTopArticles();

    // 3. Carrousel Coverflow "Ventes par catégorie"
    afficherCarrouselCategories();

    // 4. Afficher les 5 derniers clients sous forme d'avatars d'initiales
    const zoneAvatars = document.getElementById('avatars-recents');
    if (zoneAvatars) {
        zoneAvatars.innerHTML = '';
        const derniers = clients.slice(-5);
        const couleursAvatars = [
            'bg-[#132A13] text-[#F8F5EE]',
            'bg-[#008060] text-[#F8F5EE]',
            'bg-[#84CC16] text-[#132A13]',
            'bg-[#4D9E7A] text-[#F8F5EE]',
            'bg-[#3D705F] text-[#F8F5EE]'
        ];

        for (let i = 0; i < derniers.length; i++) {
            const nomClient = derniers[i].nom || derniers[i].entreprise || 'CL';
            const initiales = nomClient.trim().slice(0, 2).toUpperCase();
            const pastille = document.createElement('span');
            pastille.title = nomClient;
            pastille.className = 'w-8 h-8 rounded-full border-2 border-[#F8F5EE] text-xs font-bold flex items-center justify-center ' + couleursAvatars[i % couleursAvatars.length];
            pastille.textContent = initiales;
            zoneAvatars.appendChild(pastille);
        }
    }
}


// ===== Vitrine Podium "Top Articles" (5 cartes centrées + filtres) =====

function filtrerTopArticles(categorieId) {
    categorieArticleActive = categorieId;
    indexArticleActif = 0;
    afficherTopArticles();
}

function afficherTopArticles() {
    const produits = voir(KEYS.PRODUITS);
    const commandes = voir(KEYS.COMMANDES);
    const categories = voir(KEYS.CATEGORIES);

    const podium = document.getElementById('podium-articles');
    const zoneFiltres = document.getElementById('filtres-top-articles');
    const btnPrec = document.getElementById('btn-article-prec');
    const btnSuiv = document.getElementById('btn-article-suiv');

    if (!podium || !zoneFiltres) return;

    // 1. Calculer les unités vendues pour chaque produit et chaque catégorie
    const ventesParProduit = {};
    for (let i = 0; i < commandes.length; i++) {
        const lignes = commandes[i].lignes || [];
        for (let j = 0; j < lignes.length; j++) {
            const pid = Number(lignes[j].produitId);
            const qte = Number(lignes[j].quantite) || 0;
            ventesParProduit[pid] = (ventesParProduit[pid] || 0) + qte;
        }
    }

    const statsProduits = [];
    const ventesParCategorie = {};

    for (let i = 0; i < produits.length; i++) {
        const prod = produits[i];
        const ventes = ventesParProduit[Number(prod.id)] || 0;

        // Retrouver le nom de la catégorie
        let nomCat = 'Catalogue';
        for (let c = 0; c < categories.length; c++) {
            if (Number(categories[c].id) === Number(prod.categorieId)) {
                nomCat = categories[c].nom;
                break;
            }
        }

        ventesParCategorie[prod.categorieId] = (ventesParCategorie[prod.categorieId] || 0) + ventes;

        statsProduits.push({
            id: prod.id,
            nom: prod.nom,
            prix: Number(prod.prix) || 0,
            categorieId: prod.categorieId,
            categorieNom: nomCat,
            ventes: ventes,
            image: IMAGES_TOP_ARTICLES[Number(prod.id)] || IMAGE_SECOURS_ARTICLE
        });
    }

    // Trier du plus vendu au moins vendu
    statsProduits.sort(function (a, b) {
        if (b.ventes !== a.ventes) return b.ventes - a.ventes;
        return b.prix - a.prix;
    });

    // 2. Construire les boutons filtres (Tous + 4 principales catégories vendues)
    const topCats = [];
    for (let c = 0; c < categories.length; c++) {
        const tot = ventesParCategorie[categories[c].id] || 0;
        if (tot > 0) {
            topCats.push({ id: String(categories[c].id), nom: categories[c].nom, ventes: tot });
        }
    }
    topCats.sort(function (a, b) { return b.ventes - a.ventes; });
    const quatreCats = topCats.slice(0, 4);

    zoneFiltres.innerHTML = '';
    const boutonsConfig = [{ id: 'tous', nom: 'Tous' }].concat(quatreCats);

    for (let i = 0; i < boutonsConfig.length; i++) {
        const b = boutonsConfig[i];
        const estActif = String(categorieArticleActive) === String(b.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = b.nom;
        btn.className = estActif
            ? 'rounded-full px-4 py-1 text-xs font-semibold uppercase tracking-wider bg-[#F8F5EE] text-[#132A13] transition cursor-pointer'
            : 'rounded-full px-4 py-1 text-xs font-semibold uppercase tracking-wider bg-[#132A13]/40 text-[#F8F5EE]/80 border border-white/15 hover:bg-white/15 transition cursor-pointer';

        btn.onclick = function () {
            filtrerTopArticles(b.id);
        };
        zoneFiltres.appendChild(btn);
    }

    // 3. Filtrer selon la catégorie sélectionnée et garder les 5 premiers articles
    const filtres = [];
    for (let i = 0; i < statsProduits.length; i++) {
        if (categorieArticleActive === 'tous' || String(statsProduits[i].categorieId) === String(categorieArticleActive)) {
            filtres.push(statsProduits[i]);
        }
    }
    const liste = filtres.slice(0, 5);

    podium.innerHTML = '';
    if (liste.length === 0) {
        podium.innerHTML = '<p class="text-sm text-[#EAE4D3]/75">Aucun article trouvé pour cette catégorie.</p>';
        return;
    }

    if (indexArticleActif >= liste.length) indexArticleActif = 0;

    // 4. Déterminer les décalages visuels pour centrer la carte active sur le podium
    let decalages = [0];
    if (liste.length === 2) decalages = [0, 1];
    else if (liste.length === 3) decalages = [-1, 0, 1];
    else if (liste.length === 4) decalages = [-1, 0, 1, 2];
    else if (liste.length >= 5) decalages = [-2, -1, 0, 1, 2];

    for (let k = 0; k < decalages.length; k++) {
        const d = decalages[k];
        const idx = (indexArticleActif + d + liste.length) % liste.length;
        const art = liste[idx];

        let classePos = '';
        if (d === -1 || d === 1) classePos = 'podium-cote-1';
        else if (d === -2 || d === 2) classePos = 'podium-cote-2';

        const estCentre = (d === 0);
        const rangTexte = (idx + 1) < 10 ? '0' + (idx + 1) : String(idx + 1);
        const prixTexte = art.prix.toLocaleString('fr-FR') + ' MAD';
        const carte = document.createElement('div');

        if (estCentre) {
            // Carte centrale : Verre strié lumineux
            carte.className = 'carte-article carte-article-active';
            carte.innerHTML =
                '<p class="text-xs font-semibold text-[#F8F5EE]">Top #' + (idx + 1) + ' • Best-seller</p>' +
                '<div class="my-3 flex items-center justify-center">' +
                    '<img src="' + art.image + '" alt="' + art.nom + '" onerror="this.src=IMAGE_SECOURS_ARTICLE" class="max-h-36 w-full object-contain drop-shadow-xl" />' +
                '</div>' +
                '<div>' +
                    '<h3 class="text-xl md:text-2xl font-bold text-[#F8F5EE] leading-tight line-clamp-2" title="' + art.nom + '">' + art.nom + '</h3>' +
                    '<p class="text-[10px] uppercase tracking-[0.2em] text-[#F8F5EE]/80 mt-2 truncate">' + art.categorieNom + ' • ' + art.ventes + ' VENTES • ' + prixTexte + '</p>' +
                '</div>';
        } else {
            // Cartes latérales : Papier Crème Éditorial
            carte.className = 'carte-article carte-article-creme ' + classePos;
            carte.innerHTML =
                '<div class="flex justify-between text-[9px] font-bold uppercase tracking-widest text-[#132A13]">' +
                    '<span>TOP</span>' +
                    '<span>ARTICLE</span>' +
                    '<span>#' + rangTexte + '</span>' +
                '</div>' +
                '<div class="my-2">' +
                    '<h3 class="text-base font-extrabold uppercase leading-tight text-[#008060] line-clamp-2" title="' + art.nom + '">' + art.nom + '</h3>' +
                    '<p class="text-xs text-[#4A635B] truncate mt-1">' + art.categorieNom + '</p>' +
                    '<div class="mt-2.5 flex items-center justify-center">' +
                        '<img src="' + art.image + '" alt="' + art.nom + '" onerror="this.src=IMAGE_SECOURS_ARTICLE" class="h-20 w-full object-contain" />' +
                    '</div>' +
                '</div>' +
                '<div>' +
                    '<div class="border-t border-[#132A13]/30 my-2"></div>' +
                    '<div class="flex justify-between text-[11px] font-semibold text-[#132A13]">' +
                        '<span>VENTES</span>' +
                        '<span>' + art.ventes + ' u. • ' + prixTexte + '</span>' +
                    '</div>' +
                '</div>';
        }

        carte.onclick = function () {
            indexArticleActif = idx;
            afficherTopArticles();
        };

        podium.appendChild(carte);
    }

    // 5. Flèches de navigation gauche / droite
    if (btnPrec) {
        btnPrec.onclick = function () {
            indexArticleActif = (indexArticleActif - 1 + liste.length) % liste.length;
            afficherTopArticles();
        };
    }
    if (btnSuiv) {
        btnSuiv.onclick = function () {
            indexArticleActif = (indexArticleActif + 1) % liste.length;
            afficherTopArticles();
        };
    }
}


// ===== Carrousel Coverflow "Ventes par catégorie" (rotation automatique) =====

function afficherCarrouselCategories() {
    const categories = voir(KEYS.CATEGORIES);
    const produits = voir(KEYS.PRODUITS);
    const commandes = voir(KEYS.COMMANDES);

    const piste = document.getElementById('carrousel-piste');
    const zonePoints = document.getElementById('carrousel-points');
    const conteneur = document.getElementById('carrousel-categories');
    const btnPrec = document.getElementById('btn-cat-prec');
    const btnSuiv = document.getElementById('btn-cat-suiv');

    if (!piste || !zonePoints) return;
    if (timerCarrousel) clearInterval(timerCarrousel);

    // 1. Calculer le total des ventes et le nombre d'unités pour chaque catégorie
    const statsParCategorie = [];
    for (let i = 0; i < categories.length; i++) {
        statsParCategorie.push({
            id: categories[i].id,
            nom: categories[i].nom,
            total: 0,
            unites: 0
        });
    }

    for (let i = 0; i < commandes.length; i++) {
        const lignes = commandes[i].lignes || [];
        for (let j = 0; j < lignes.length; j++) {
            const ligne = lignes[j];
            let catId = null;

            for (let p = 0; p < produits.length; p++) {
                if (Number(produits[p].id) === Number(ligne.produitId)) {
                    catId = produits[p].categorieId;
                    break;
                }
            }

            if (catId !== null) {
                const qte = Number(ligne.quantite) || 0;
                const montant = qte * (Number(ligne.prixUnitaire) || 0);
                for (let c = 0; c < statsParCategorie.length; c++) {
                    if (Number(statsParCategorie[c].id) === Number(catId)) {
                        statsParCategorie[c].total += montant;
                        statsParCategorie[c].unites += qte;
                        break;
                    }
                }
            }
        }
    }

    // Garder uniquement les catégories qui ont des ventes, puis trier du plus élevé au plus bas
    const avecVentes = [];
    let totalGlobal = 0;
    for (let i = 0; i < statsParCategorie.length; i++) {
        if (statsParCategorie[i].total > 0) {
            avecVentes.push(statsParCategorie[i]);
            totalGlobal += statsParCategorie[i].total;
        }
    }

    avecVentes.sort(function (a, b) {
        return b.total - a.total;
    });

    // Garder les 10 meilleures catégories pour un carrousel fluide et lisible
    const liste = avecVentes.slice(0, 10);

    piste.innerHTML = '';
    zonePoints.innerHTML = '';

    if (liste.length === 0 || totalGlobal === 0) {
        piste.innerHTML = '<div class="flex items-center justify-center h-full text-sm text-[#4A635B]">Aucune vente enregistrée pour le moment.</div>';
        return;
    }

    // 2. Construire les cartes et les points indicateurs
    const cartes = [];
    const points = [];
    indexActif = 0;

    for (let i = 0; i < liste.length; i++) {
        const cat = liste[i];
        const pourcentage = Math.max(1, Math.round((cat.total / totalGlobal) * 100));

        const carte = document.createElement('div');
        carte.className = 'carte-coverflow';
        carte.innerHTML =
            '<div class="mb-3">' +
                '<span class="badge-rang">#' + (i + 1) + ' Top catégorie</span>' +
                '<h3 class="text-sm font-bold mt-2 truncate" title="' + cat.nom + '">' + cat.nom + '</h3>' +
            '</div>' +
            '<div class="my-3 text-center">' +
                '<div class="text-3xl font-bold leading-none">' + pourcentage + '%</div>' +
                '<p class="texte-sub text-[11px] mt-1 mb-2.5">des ventes totales</p>' +
                '<div class="charge-pilule">' +
                    '<div class="charge-remplissage" style="width: ' + pourcentage + '%;"></div>' +
                '</div>' +
            '</div>' +
            '<div class="flex items-center justify-between pt-2 text-xs" style="border-top: 1px solid rgba(128, 128, 128, 0.22);">' +
                '<strong class="font-bold">' + Math.round(cat.total).toLocaleString('fr-FR') + ' DH</strong>' +
                '<span class="texte-sub">' + cat.unites + ' ventes</span>' +
            '</div>';

        carte.onclick = function () {
            indexActif = i;
            mettreAJourPositions();
        };

        piste.appendChild(carte);
        cartes.push(carte);

        const point = document.createElement('button');
        point.type = 'button';
        point.setAttribute('aria-label', 'Afficher ' + cat.nom);
        point.className = 'h-2 rounded-full transition-all cursor-pointer';
        point.onclick = function () {
            indexActif = i;
            mettreAJourPositions();
        };
        zonePoints.appendChild(point);
        points.push(point);
    }

    // 3. Placer les 5 cartes visibles en profondeur autour de indexActif
    function mettreAJourPositions() {
        const n = cartes.length;
        for (let i = 0; i < n; i++) {
            let diff = i - indexActif;
            if (diff > n / 2) diff = diff - n;
            if (diff < -n / 2) diff = diff + n;

            let classePos = 'pos-cachee';
            if (diff === 0) classePos = 'pos-centre';
            else if (diff === -1) classePos = 'pos-gauche-1';
            else if (diff === 1) classePos = 'pos-droite-1';
            else if (diff === -2) classePos = 'pos-gauche-2';
            else if (diff === 2) classePos = 'pos-droite-2';

            cartes[i].className = 'carte-coverflow ' + classePos;

            if (i === indexActif) {
                points[i].className = 'h-2 w-6 rounded-full bg-[#132A13] transition-all cursor-pointer';
            } else {
                points[i].className = 'h-2 w-2 rounded-full bg-[#132A13]/25 hover:bg-[#132A13]/50 transition-all cursor-pointer';
            }
        }
    }

    function tournerSuivant() {
        indexActif = (indexActif + 1) % cartes.length;
        mettreAJourPositions();
    }

    function tournerPrecedent() {
        indexActif = (indexActif - 1 + cartes.length) % cartes.length;
        mettreAJourPositions();
    }

    function demarrerRotation() {
        if (timerCarrousel) clearInterval(timerCarrousel);
        timerCarrousel = setInterval(tournerSuivant, 3000);
    }

    // 4. Contrôles manuels et pause au survol
    if (btnSuiv) btnSuiv.onclick = tournerSuivant;
    if (btnPrec) btnPrec.onclick = tournerPrecedent;

    if (conteneur) {
        conteneur.onmouseenter = function () {
            if (timerCarrousel) clearInterval(timerCarrousel);
        };
        conteneur.onmouseleave = function () {
            demarrerRotation();
        };
    }

    mettreAJourPositions();
    demarrerRotation();
}


// ===== Notifications dynamiques (cloche du header) =====

function initialiserNotifications() {
    const produits = voir(KEYS.PRODUITS);
    const factures = voir(KEYS.FACTURES);
    const commandes = voir(KEYS.COMMANDES);

    const alertes = [];

    // 1. Produits en alerte de stock
    for (let i = 0; i < produits.length; i++) {
        if (Number(produits[i].stock) <= Number(produits[i].seuilAlerte)) {
            alertes.push({
                type: 'Stock faible',
                texte: produits[i].nom + ' (' + produits[i].stock + ' restant)',
                couleur: 'bg-[#EAE4D3] text-[#132A13]',
                lien: 'pages/produits.html'
            });
        }
    }

    // 2. Factures en retard
    for (let i = 0; i < factures.length; i++) {
        if (factures[i].statut === 'En retard') {
            alertes.push({
                type: 'Facture en retard',
                texte: factures[i].numero + ' — ' + factures[i].clientNom,
                couleur: 'bg-[#E06D53]/15 text-[#B5472E]',
                lien: 'pages/factures.html'
            });
        }
    }

    // 3. Commandes en attente
    for (let i = 0; i < commandes.length; i++) {
        if (commandes[i].statut === 'En attente') {
            alertes.push({
                type: 'Commande en attente',
                texte: 'Commande #' + commandes[i].id + ' à traiter',
                couleur: 'bg-[#008060]/15 text-[#008060]',
                lien: 'pages/commandes.html'
            });
        }
    }

    const badge = document.getElementById('badge-notif');
    const liste = document.getElementById('liste-notifications');
    const btnNotif = document.getElementById('btn-notifications');
    const panel = document.getElementById('panel-notifications');

    // Afficher le total dans la pastille corail
    if (alertes.length > 0) {
        badge.textContent = alertes.length > 9 ? '9+' : alertes.length;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }

    // Remplir le panneau avec maximum 6 alertes
    liste.innerHTML = '';
    if (alertes.length === 0) {
        liste.innerHTML = '<li class="text-xs text-[#4A635B] py-3 text-center">Aucune alerte en cours.</li>';
    } else {
        const maxAlertes = Math.min(6, alertes.length);
        for (let i = 0; i < maxAlertes; i++) {
            const a = alertes[i];
            const li = document.createElement('li');
            li.innerHTML =
                '<a href="' + a.lien + '" class="block p-2.5 rounded-xl hover:bg-[#132A13]/5 transition">' +
                '<span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold mb-1 ' + a.couleur + '">' + a.type + '</span>' +
                '<p class="text-xs font-medium text-[#0F2922] truncate">' + a.texte + '</p>' +
                '</a>';
            liste.appendChild(li);
        }
    }

    // Ouvrir / fermer le panneau au clic
    btnNotif.onclick = function (event) {
        event.stopPropagation();
        panel.classList.toggle('hidden');
    };

    document.addEventListener('click', function (event) {
        if (!panel.contains(event.target) && !btnNotif.contains(event.target)) {
            panel.classList.add('hidden');
        }
    });
}


// ===== Tableau "Activité récente — Factures" branché sur table.js =====

function initialiserTableauFactures() {
    let tableauFactures = null;
    const modalDetails = document.getElementById('modal-details-facture');
    const contenuDetails = document.getElementById('contenu-details-facture');

    document.getElementById('btn-fermer-facture').onclick = function () {
        modalDetails.close();
    };

    function voirDetailsFacture(facture) {
        contenuDetails.innerHTML =
            '<dt>Numéro</dt><dd>' + facture.numero + '</dd>' +
            '<dt>Client</dt><dd>' + facture.clientNom + '</dd>' +
            '<dt>Commande</dt><dd>#' + facture.commandeId + '</dd>' +
            '<dt>Date</dt><dd>' + facture.date + '</dd>' +
            '<dt>Échéance</dt><dd>' + (facture.dateEcheance || '-') + '</dd>' +
            '<dt>Montant HT</dt><dd>' + Number(facture.montantHT).toFixed(2) + ' MAD</dd>' +
            '<dt>TVA (20%)</dt><dd>' + Number(facture.tva).toFixed(2) + ' MAD</dd>' +
            '<dt>Montant TTC</dt><dd>' + Number(facture.montantTTC).toFixed(2) + ' MAD</dd>' +
            '<dt>Statut</dt><dd>' + facture.statut + '</dd>';
        modalDetails.showModal();
    }

    function modifierFacture() {
        window.location.href = 'pages/factures.html';
    }

    function supprimerFacture(facture) {
        if (typeof estAdmin === 'function' && !estAdmin()) {
            alert('Action refusée : seul un administrateur peut supprimer une facture.');
            return;
        }
        const ok = confirm('Supprimer la facture ' + facture.numero + ' ?');
        if (ok) {
            supprimer(KEYS.FACTURES, facture.id);
            if (tableauFactures) tableauFactures.refresh();
            dessinerPartieAnas();
        }
    }

    tableauFactures = Table.init({
        data: function () {
            return voir(KEYS.FACTURES);
        },
        columns: [
            { key: 'numero', label: 'Facture' },
            { key: 'clientNom', label: 'Client' },
            {
                key: 'commandeId',
                label: 'Commande',
                format: function (f) { return '#' + f.commandeId; }
            },
            { key: 'date', label: 'Date' },
            {
                key: 'montantTTC',
                label: 'Montant TTC',
                format: function (f) {
                    return Number(f.montantTTC).toLocaleString('fr-FR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    }) + ' MAD';
                }
            },
            { key: 'statut', label: 'Statut', badge: true }
        ],
        filters: ['statut', 'clientNom'],
        csvFilename: 'factures_dashboard.csv',
        onView: voirDetailsFacture,
        onEdit: modifierFacture,
        onDelete: supprimerFacture
    });

    return tableauFactures;
}
