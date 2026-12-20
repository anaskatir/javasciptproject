// ===== charts.js — partie Mohammed (adaptée à la palette Émeraude & Crème) =====

let chartClients = null;

function dessinerPartieMohammed() {
    const clients = voir(KEYS.CLIENTS);
    const commandes = voir(KEYS.COMMANDES);

    // KPI : Commandes en attente = nombre de commandes dont le statut est "En attente"
    let nbEnAttente = 0;
    for (let i = 0; i < commandes.length; i++) {
        if (commandes[i].statut === 'En attente') nbEnAttente++;
    }
    document.getElementById('kpi-attente').textContent = nbEnAttente;

    // Section : Boîte métallique + Polaroids "Commandes par statut"
    afficherBoiteStatuts();

    // Graphique éditorial : Nouveaux clients par mois
    dessinerGraphiqueClients(clients);
}


// ===== Graphique éditorial "Nouveaux clients par mois" (barres fondues) =====

function dessinerGraphiqueClients(clients) {
    const ANNEE = 2026;
    const nomsMois = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    const nbParMois = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    let totalAnnee = 0;

    // Compter les nouveaux clients inscrits chaque mois de l'année
    for (let i = 0; i < clients.length; i++) {
        const date = clients[i].dateInscription;
        if (date && Number(date.slice(0, 4)) === ANNEE) {
            const numeroMois = Number(date.slice(5, 7));
            if (numeroMois >= 1 && numeroMois <= 12) {
                nbParMois[numeroMois - 1]++;
                totalAnnee++;
            }
        }
    }

    // Mettre à jour le titre bicolore dynamique
    const elTotal = document.getElementById('total-clients-annee');
    if (elTotal) {
        const libelle = totalAnnee > 1 ? ' nouveaux clients' : ' nouveau client';
        elTotal.textContent = totalAnnee + libelle;
    }

    const canvas = document.getElementById('graphique-clients');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Trouver le mois record pour le mettre en valeur
    let maxClients = 0;
    for (let m = 0; m < nbParMois.length; m++) {
        if (nbParMois[m] > maxClients) maxClients = nbParMois[m];
    }

    // Créer 2 dégradés verticaux adaptés au fond sombre (vert lime -> émeraude -> transparent)
    const degradeStandard = ctx.createLinearGradient(0, 0, 0, 280);
    degradeStandard.addColorStop(0, '#A3E635');
    degradeStandard.addColorStop(0.55, '#10B981');
    degradeStandard.addColorStop(1, 'rgba(16, 185, 129, 0)');

    const degradeRecord = ctx.createLinearGradient(0, 0, 0, 280);
    degradeRecord.addColorStop(0, '#D9F99D');
    degradeRecord.addColorStop(0.55, '#22C55E');
    degradeRecord.addColorStop(1, 'rgba(16, 185, 129, 0)');

    const fondsBarres = [];
    for (let m = 0; m < nbParMois.length; m++) {
        if (maxClients > 0 && nbParMois[m] === maxClients) {
            fondsBarres.push(degradeRecord);
        } else {
            fondsBarres.push(degradeStandard);
        }
    }

    // Petit plugin Chart.js pour écrire le chiffre exact en blanc au-dessus de chaque barre
    const pluginValeursAuDessus = {
        id: 'valeursAuDessusClients',
        afterDatasetsDraw: function (chart) {
            const c = chart.ctx;
            const meta = chart.getDatasetMeta(0);
            const valeurs = chart.data.datasets[0].data;

            c.save();
            c.font = 'bold 12px Inter, sans-serif';
            c.fillStyle = '#FFFFFF';
            c.textAlign = 'center';
            c.textBaseline = 'bottom';

            for (let i = 0; i < meta.data.length; i++) {
                const valeur = valeurs[i];
                if (valeur > 0) {
                    const barre = meta.data[i];
                    c.fillText(valeur, barre.x, barre.y - 6);
                }
            }
            c.restore();
        }
    };

    if (chartClients) chartClients.destroy();
    chartClients = new Chart(canvas, {
        type: 'bar',
        data: {
            labels: nomsMois,
            datasets: [{
                data: nbParMois,
                backgroundColor: fondsBarres,
                borderWidth: 0,
                borderRadius: { topLeft: 6, topRight: 6 },
                borderSkipped: false,
                barPercentage: 0.55
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { top: 20 } },
            plugins: { legend: { display: false } },
            scales: {
                x: {
                    grid: { display: false },
                    border: { color: 'rgba(255, 255, 255, 0.14)' },
                    ticks: { color: 'rgba(255, 255, 255, 0.65)', font: { size: 11 } }
                },
                y: {
                    beginAtZero: true,
                    suggestedMax: maxClients + 2,
                    border: { display: false },
                    grid: { color: 'rgba(255, 255, 255, 0.08)' },
                    ticks: { color: 'rgba(255, 255, 255, 0.65)', font: { size: 11 }, precision: 0 }
                }
            }
        },
        plugins: [pluginValeursAuDessus]
    });
}


// ===== Boîte métallique & Polaroids "Commandes par statut" =====

// Retourne la date du jour au format court JJ.MM.AA (ex: 14.12.26)
function formaterDateCourte() {
    const aujourdhui = new Date();
    const jour = aujourdhui.getDate();
    const mois = aujourdhui.getMonth() + 1;
    const annee = String(aujourdhui.getFullYear()).slice(-2);

    const jourTxt = jour < 10 ? '0' + jour : String(jour);
    const moisTxt = mois < 10 ? '0' + mois : String(mois);
    return jourTxt + '.' + moisTxt + '.' + annee;
}

function afficherBoiteStatuts() {
    const commandes = voir(KEYS.COMMANDES);
    const compartimentHaut = document.getElementById('compartiment-haut');
    const compartimentBasCartes = document.getElementById('compartiment-bas-cartes');
    const elTotal = document.getElementById('statuts-total');

    const totalCommandes = commandes.length;
    if (elTotal) elTotal.textContent = totalCommandes.toLocaleString('fr-FR');
    if (!compartimentHaut || !compartimentBasCartes) return;

    // Configuration des 5 statuts dans l'ordre d'affichage
    const listeStatuts = [
        { nom: 'Livrée', pastille: '#22C55E', angle: 'angle-1' },
        { nom: 'Validée', pastille: '#0D9488', angle: 'angle-2' },
        { nom: 'Expédiée', pastille: '#86B094', angle: 'angle-3' },
        { nom: 'En attente', pastille: '#A3B84C', angle: 'angle-4' },
        { nom: 'Annulée', pastille: '#E06D53', angle: 'angle-5' }
    ];

    // Compter les commandes et additionner le montant total par statut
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

    const dateJour = formaterDateCourte();
    compartimentHaut.innerHTML = '';
    compartimentBasCartes.innerHTML = '';

    // Construire chaque carte Polaroid et la ranger dans le bon compartiment
    for (let s = 0; s < listeStatuts.length; s++) {
        const st = listeStatuts[s];
        const nb = comptes[s];
        const montant = Math.round(montants[s]).toLocaleString('fr-FR');
        const pourcentage = totalCommandes > 0 ? Math.round((nb / totalCommandes) * 100) : 0;

        const polaroid = document.createElement('article');
        polaroid.className = 'carte-polaroid ' + st.angle;
        polaroid.innerHTML =
            '<div class="polaroid-ecran">' +
                '<div class="flex items-center justify-between">' +
                    '<span class="font-manuscrite text-sm text-[#F8F5EE]/75">' + dateJour + '</span>' +
                    '<span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: ' + st.pastille + ';"></span>' +
                '</div>' +
                '<div class="flex flex-col items-center justify-center text-center my-auto">' +
                    '<span class="font-manuscrite text-4xl md:text-5xl font-bold text-[#F8F5EE] leading-none">' + pourcentage + '%</span>' +
                    '<span class="font-manuscrite text-lg text-[#F8F5EE]/90 mt-1">' + nb + ' CMD</span>' +
                '</div>' +
                '<div class="h-1"></div>' +
            '</div>' +
            '<p class="font-manuscrite text-base font-semibold text-[#132A13] text-center mt-2.5 leading-tight">' +
                st.nom + ' • ' + montant + ' MAD' +
            '</p>';

        if (s < 3) {
            compartimentHaut.appendChild(polaroid);
        } else {
            compartimentBasCartes.appendChild(polaroid);
        }
    }
}


// ===== charts.js — partie Anas (Thème Émeraude & Crème) =====

let indexActif = 0;
let timerCarrousel = null;
let indexArticleActif = 0;
let categorieArticleActive = 'tous';

const IMAGES_TOP_ARTICLES = {
    1: 'assets/images/produits/dell-latitude-5540.png',
    2: 'assets/images/produits/hp-elitebook-840-g10.png',
    3: 'assets/images/produits/lenovo-thinkpad-t14-gen4.png',
    4: 'assets/images/produits/apple-macbook-air-m3.png',
    5: 'assets/images/produits/asus-expertbook-b5.png',
    6: 'assets/images/produits/hp-prodesk-400-g9.png',
    7: 'assets/images/produits/dell-optiplex-7010.png',
    8: 'assets/images/produits/lenovo-thinkcentre-neo-50s.png',
    9: 'assets/images/produits/dell-ultrasharp-27.png',
    10: 'assets/images/produits/lg-ultrawide-34.png',
    11: 'assets/images/produits/samsung-viewfinity-s6.png',
    12: 'assets/images/produits/hp-e24-g5.png',
    23: 'assets/images/produits/lacie-rugged-mini-4to.png',
    24: 'assets/images/produits/crucial-16go-ddr5.png',
    25: 'assets/images/produits/corsair-vengeance-32go-ddr5.png',
    26: 'assets/images/produits/kingston-fury-16go-ddr4.png',
    29: 'assets/images/produits/intel-core-i7-14700k.png',
    36: 'assets/images/produits/noctua-nh-d15.png'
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

    // 2. Graphique éditorial en barres horizontales "Aperçu mensuel" (#graphique-revenus)
    const selectPeriode = document.getElementById('filtre-periode-revenus');
    const periodeInitiale = selectPeriode ? selectPeriode.value : 'annee';
    afficherApercuMensuel(revenusParMois, periodeInitiale);

    if (selectPeriode) {
        selectPeriode.onchange = function () {
            afficherApercuMensuel(revenusParMois, selectPeriode.value);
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
            pastille.className = 'w-8 h-8 rounded-full border-2 border-[#071611] text-xs font-bold flex items-center justify-center ' + couleursAvatars[i % couleursAvatars.length];
            pastille.textContent = initiales;
            zoneAvatars.appendChild(pastille);
        }
    }
}


// ===== Aperçu mensuel éditorial (Barres horizontales à dégradé fondu) =====

function filtrerPeriode(revenusParMois, periode) {
    const moisComplets = [
        'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
        'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ];

    const tous = [];
    for (let i = 0; i < 12; i++) {
        tous.push({
            mois: moisComplets[i],
            montant: revenusParMois[i] || 0
        });
    }

    if (periode === 's1') {
        return tous.slice(0, 6);
    }
    if (periode === 's2') {
        return tous.slice(6, 12);
    }
    if (periode === 'top6') {
        const tries = tous.slice();
        tries.sort(function (a, b) {
            return b.montant - a.montant;
        });
        return tries.slice(0, 6);
    }
    return tous;
}

function afficherApercuMensuel(revenusParMois, periode) {
    const conteneur = document.getElementById('graphique-revenus');
    const elPic = document.getElementById('pic-mensuel-info');
    if (!conteneur) return;

    const liste = filtrerPeriode(revenusParMois, periode);

    // Trouver le mois record sur la période sélectionnée
    let maxMontant = 0;
    let meilleurMois = '—';
    for (let i = 0; i < liste.length; i++) {
        if (liste[i].montant > maxMontant) {
            maxMontant = liste[i].montant;
            meilleurMois = liste[i].mois;
        }
    }

    if (elPic) {
        if (maxMontant > 0) {
            elPic.textContent = 'Pic en ' + meilleurMois + ' : ' + formatMAD(maxMontant);
        } else {
            elPic.textContent = 'Aucune facture enregistrée sur cette période';
        }
    }

    // Adapter l'épaisseur des barres : plus fines si 12 mois affichés
    const hauteurBarre = periode === 'annee' ? 'h-6' : 'h-8';
    conteneur.innerHTML = '';

    for (let i = 0; i < liste.length; i++) {
        const item = liste[i];
        const largeur = (item.montant > 0 && maxMontant > 0)
            ? Math.max(4, Math.round((item.montant / maxMontant) * 100))
            : 0;
        const estRecord = (maxMontant > 0 && item.montant === maxMontant);
        const classeRecord = estRecord ? ' barre-record' : '';

        const ligne = document.createElement('div');
        ligne.className = 'ligne-mensuelle flex items-center gap-3 my-2';
        ligne.innerHTML =
            '<span class="w-24 text-right text-sm font-bold text-[#F8F5EE] shrink-0">' + formatMAD(item.montant) + '</span>' +
            '<span class="trait-repere-mensuel"></span>' +
            '<div class="barre-mensuelle-piste ' + hauteurBarre + '">' +
                '<div class="barre-mensuelle-fondue' + classeRecord + '" style="width: ' + largeur + '%;" title="' + item.mois + ' : ' + formatMAD(item.montant) + '"></div>' +
            '</div>' +
            '<span class="trait-repere-mensuel"></span>' +
            '<span class="w-20 text-xs font-medium text-white/75 shrink-0">' + item.mois + '</span>';

        conteneur.appendChild(ligne);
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
        piste.innerHTML = '<div class="flex items-center justify-center h-full text-sm text-white/60">Aucune vente enregistrée pour le moment.</div>';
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
            '<div class="flex items-center justify-between pt-2 text-xs" style="border-top: 1px solid rgba(255, 255, 255, 0.12);">' +
                '<strong class="font-bold">' + Math.round(cat.total).toLocaleString('fr-FR') + ' MAD</strong>' +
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
                points[i].className = 'h-2 w-6 rounded-full bg-white transition-all cursor-pointer';
            } else {
                points[i].className = 'h-2 w-2 rounded-full bg-white/25 hover:bg-white/50 transition-all cursor-pointer';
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
            Table.afficherMessage('Action refusée', 'Seul un administrateur peut supprimer une facture.');
            return;
        }
        Table.confirmerSuppression(
            'Supprimer la facture',
            'Voulez-vous vraiment supprimer la facture ' + facture.numero + ' ? Cette action est irréversible.',
            function () {
                supprimer(KEYS.FACTURES, facture.id);
                if (tableauFactures) tableauFactures.refresh();
                dessinerPartieAnas();
            }
        );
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


// ===== Rail porte-bons & 6 tickets suspendus (Résumé en direct) =====

function genererTicketsResume() {
    const piste = document.getElementById('liste-tickets-resume');
    if (!piste) return;

    const factures = voir(KEYS.FACTURES);
    const commandes = voir(KEYS.COMMANDES);
    const clients = voir(KEYS.CLIENTS);
    const produits = voir(KEYS.PRODUITS);
    const categories = voir(KEYS.CATEGORIES);
    const utilisateurs = voir(KEYS.UTILISATEURS);

    // 1. Calculs Chiffre d'affaires & Factures
    let totalCA = 0;
    let nbFacturesPayees = 0;
    let nbFacturesAttente = 0;
    for (let i = 0; i < factures.length; i++) {
        const f = factures[i];
        totalCA += Number(f.montantTTC) || 0;
        if (f.statut === 'Payee' || f.statut === 'Payée') {
            nbFacturesPayees++;
        } else if (f.statut === 'En attente' || f.statut === 'En retard') {
            nbFacturesAttente++;
        }
    }

    // 2. Calculs Commandes + ventes par produit et par catégorie
    let nbLivrees = 0;
    let nbCmdAttente = 0;
    let nbAnnulees = 0;
    const ventesParProduit = {};
    const ventesParCategorie = {};
    let totalVentesCat = 0;

    for (let i = 0; i < commandes.length; i++) {
        const cmd = commandes[i];
        if (cmd.statut === 'Livrée') nbLivrees++;
        else if (cmd.statut === 'En attente') nbCmdAttente++;
        else if (cmd.statut === 'Annulée') nbAnnulees++;

        const lignes = cmd.lignes || [];
        for (let j = 0; j < lignes.length; j++) {
            const pid = Number(lignes[j].produitId);
            const qte = Number(lignes[j].quantite) || 0;
            const montant = qte * (Number(lignes[j].prixUnitaire) || 0);
            ventesParProduit[pid] = (ventesParProduit[pid] || 0) + qte;

            for (let p = 0; p < produits.length; p++) {
                if (Number(produits[p].id) === pid) {
                    const cid = produits[p].categorieId;
                    ventesParCategorie[cid] = (ventesParCategorie[cid] || 0) + montant;
                    totalVentesCat += montant;
                    break;
                }
            }
        }
    }

    // 3. Calculs Clients (actifs & inscrits en 2026)
    let nbClientsActifs = 0;
    let nbClients2026 = 0;
    for (let i = 0; i < clients.length; i++) {
        const st = String(clients[i].statut || '').toLowerCase();
        if (st === 'actif') nbClientsActifs++;
        if (clients[i].dateInscription && Number(clients[i].dateInscription.slice(0, 4)) === 2026) {
            nbClients2026++;
        }
    }

    // 4. Calculs Catalogue (stock faible) & Top article
    let nbStockFaible = 0;
    let topArticleNom = 'Aucun';
    let topArticleQte = 0;
    for (let i = 0; i < produits.length; i++) {
        if (Number(produits[i].stock) <= Number(produits[i].seuilAlerte)) {
            nbStockFaible++;
        }
        const qte = ventesParProduit[Number(produits[i].id)] || 0;
        if (qte > topArticleQte) {
            topArticleQte = qte;
            topArticleNom = produits[i].nom;
        }
    }

    // 5. Meilleure catégorie
    let topCatNom = 'Aucune';
    let topCatMontant = 0;
    for (let i = 0; i < categories.length; i++) {
        const montantCat = ventesParCategorie[categories[i].id] || 0;
        if (montantCat > topCatMontant) {
            topCatMontant = montantCat;
            topCatNom = categories[i].nom;
        }
    }
    const topCatPct = totalVentesCat > 0 ? Math.round((topCatMontant / totalVentesCat) * 100) : 0;

    // 6. Session active
    let nomConnecte = 'Administrateur';
    let roleConnecte = 'Admin';
    if (typeof getsession === 'function') {
        const session = getsession();
        if (session && session.nom) nomConnecte = session.nom;
        if (session && session.role) roleConnecte = session.role;
    }

    // Préparer les 6 tickets dans l'ordre du rail
    const tickets = [
        {
            bon: 'BON #01',
            titre: "CHIFFRE D'AFFAIRES",
            pastille: '#008060',
            kpi: formatMAD(totalCA),
            lignes: [
                { lib: 'Total factures', val: factures.length },
                { lib: 'Payées', val: nbFacturesPayees },
                { lib: 'En attente / retard', val: nbFacturesAttente }
            ],
            note: '✓ Facturation à jour',
            lien: 'pages/factures.html'
        },
        {
            bon: 'BON #02',
            titre: 'COMMANDES',
            pastille: '#84CC16',
            kpi: commandes.length + ' CMD',
            lignes: [
                { lib: 'Livrées', val: nbLivrees },
                { lib: 'En attente', val: nbCmdAttente },
                { lib: 'Annulées', val: nbAnnulees }
            ],
            note: '✓ Suivi en direct',
            lien: 'pages/commandes.html'
        },
        {
            bon: 'BON #03',
            titre: 'CLIENTS',
            pastille: '#10B981',
            kpi: clients.length + ' clients',
            lignes: [
                { lib: 'Actifs', val: nbClientsActifs },
                { lib: 'Inscrits en 2026', val: nbClients2026 }
            ],
            note: '✓ Base active',
            lien: 'pages/clients.html'
        },
        {
            bon: 'BON #04',
            titre: 'CATALOGUE',
            pastille: '#E06D53',
            kpi: produits.length + ' produits',
            lignes: [
                { lib: 'Catégories', val: categories.length },
                { lib: 'Stock faible', val: nbStockFaible }
            ],
            note: nbStockFaible > 0 ? '⚠ Stock à surveiller' : '✓ Stock sain',
            lien: 'pages/produits.html'
        },
        {
            bon: 'BON #05',
            titre: 'TOP PERFORMANCE',
            pastille: '#84CC16',
            kpi: topCatPct + '% ventes',
            lignes: [
                { lib: 'Catégorie', val: topCatNom },
                { lib: 'Top article', val: topArticleNom }
            ],
            note: '★ Meilleure vente',
            lien: 'pages/categories.html'
        },
        {
            bon: 'BON #06',
            titre: 'ÉQUIPE & SESSION',
            pastille: '#0D9488',
            kpi: utilisateurs.length + ' comptes',
            lignes: [
                { lib: 'Connecté', val: nomConnecte },
                { lib: 'Rôle', val: roleConnecte }
            ],
            note: '✓ Session active',
            lien: 'pages/utilisateurs.html'
        }
    ];

    piste.innerHTML = '';

    for (let i = 0; i < tickets.length; i++) {
        const t = tickets[i];
        const delai = ((i + 1) * 0.06).toFixed(2) + 's';

        let htmlLignes = '';
        for (let j = 0; j < t.lignes.length; j++) {
            htmlLignes +=
                '<div class="flex items-center justify-between gap-2 text-xs text-[#4A635B]">' +
                    '<span class="shrink-0">' + t.lignes[j].lib + '</span>' +
                    '<strong class="text-[#0F2922] font-semibold truncate text-right" title="' + t.lignes[j].val + '">' + t.lignes[j].val + '</strong>' +
                '</div>';
        }

        const enveloppe = document.createElement('div');
        enveloppe.className = 'ticket-suspendu';
        enveloppe.style.animationDelay = delai;

        enveloppe.innerHTML =
            '<div class="pince-ticket" aria-hidden="true"></div>' +
            '<a href="' + t.lien + '" class="ticket-resume">' +
                '<div>' +
                    '<div class="flex items-center justify-between gap-2">' +
                        '<span class="font-mono text-[10px] font-semibold text-[#4A635B]">' + t.bon + '</span>' +
                        '<span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: ' + t.pastille + ';"></span>' +
                    '</div>' +
                    '<h3 class="text-[11px] font-bold uppercase tracking-wider text-[#132A13] mt-1">' + t.titre + '</h3>' +
                    '<div class="border-t border-dashed border-[#132A13]/25 my-3"></div>' +
                    '<p class="text-2xl font-bold text-[#0F2922] leading-tight mb-3 truncate" title="' + t.kpi + '">' + t.kpi + '</p>' +
                    '<div class="space-y-1.5">' + htmlLignes + '</div>' +
                '</div>' +
                '<div class="pt-3 mt-4 border-t border-dashed border-[#132A13]/20 flex items-center justify-between">' +
                    '<span class="font-manuscrite text-base font-bold text-[#008060]">' + t.note + '</span>' +
                    '<span class="text-[11px] font-semibold text-[#132A13]">Ouvrir →</span>' +
                '</div>' +
            '</a>';

        piste.appendChild(enveloppe);
    }
}

function mettreAJourScrollRail() {
    const pisteScroll = document.getElementById('piste-scroll-rail');
    const btnGauche = document.getElementById('btn-rail-gauche');
    const btnDroite = document.getElementById('btn-rail-droite');
    const zoneIndicateur = document.getElementById('zone-indicateur-rail');
    const curseur = document.getElementById('rail-curseur');

    if (!pisteScroll) return;

    const maxScroll = pisteScroll.scrollWidth - pisteScroll.clientWidth;

    if (maxScroll <= 2) {
        if (btnGauche) btnGauche.classList.add('hidden');
        if (btnDroite) btnDroite.classList.add('hidden');
        if (zoneIndicateur) zoneIndicateur.classList.add('hidden');
        return;
    }

    if (btnGauche) {
        btnGauche.classList.remove('hidden');
        if (pisteScroll.scrollLeft <= 2) btnGauche.classList.add('inactif');
        else btnGauche.classList.remove('inactif');
    }

    if (btnDroite) {
        btnDroite.classList.remove('hidden');
        if (pisteScroll.scrollLeft >= maxScroll - 2) btnDroite.classList.add('inactif');
        else btnDroite.classList.remove('inactif');
    }

    if (zoneIndicateur) zoneIndicateur.classList.remove('hidden');

    if (curseur) {
        const pctLargeur = Math.max(25, Math.round((pisteScroll.clientWidth / pisteScroll.scrollWidth) * 100));
        const largeurPx = (140 * pctLargeur) / 100;
        const ratio = pisteScroll.scrollLeft / maxScroll;
        const decalagePx = Math.round(ratio * (140 - largeurPx));
        curseur.style.width = pctLargeur + '%';
        curseur.style.transform = 'translateX(' + decalagePx + 'px)';
    }
}

function ouvrirRailResume() {
    const overlay = document.getElementById('overlay-rail-resume');
    const railConteneur = document.getElementById('rail-conteneur');
    const pisteScroll = document.getElementById('piste-scroll-rail');
    const elDate = document.getElementById('rail-date-jour');
    if (!overlay) return;

    if (elDate) {
        const opts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
        elDate.textContent = new Date().toLocaleDateString('fr-FR', opts);
    }

    genererTicketsResume();

    // Relancer proprement l'animation de glissement du rail à chaque ouverture
    if (railConteneur) {
        railConteneur.classList.remove('rail-bloc-anime');
        void railConteneur.offsetWidth;
        railConteneur.classList.add('rail-bloc-anime');
    }

    overlay.classList.remove('hidden');

    if (pisteScroll) {
        pisteScroll.scrollLeft = 0;
    }
    setTimeout(mettreAJourScrollRail, 60);
}

function fermerRailResume() {
    const overlay = document.getElementById('overlay-rail-resume');
    if (!overlay) return;
    overlay.classList.add('hidden');
}

function initialiserRailResume() {
    const overlay = document.getElementById('overlay-rail-resume');
    const btnOuvrir = document.getElementById('btn-ouvrir-resume');
    const btnFermer = document.getElementById('btn-fermer-rail');
    const pisteScroll = document.getElementById('piste-scroll-rail');
    const btnGauche = document.getElementById('btn-rail-gauche');
    const btnDroite = document.getElementById('btn-rail-droite');

    if (btnOuvrir) btnOuvrir.onclick = ouvrirRailResume;
    if (btnFermer) btnFermer.onclick = fermerRailResume;

    if (btnGauche && pisteScroll) {
        btnGauche.onclick = function () {
            pisteScroll.scrollBy({ left: -260, behavior: 'smooth' });
        };
    }

    if (btnDroite && pisteScroll) {
        btnDroite.onclick = function () {
            pisteScroll.scrollBy({ left: 260, behavior: 'smooth' });
        };
    }

    if (pisteScroll) {
        pisteScroll.onscroll = mettreAJourScrollRail;
        pisteScroll.onwheel = function (event) {
            if (pisteScroll.scrollWidth > pisteScroll.clientWidth && event.deltaY !== 0) {
                event.preventDefault();
                pisteScroll.scrollLeft += event.deltaY;
            }
        };
    }

    if (overlay) {
        overlay.onclick = function (event) {
            if (
                !event.target.closest('.ticket-suspendu') &&
                !event.target.closest('.rail-aluminium') &&
                !event.target.closest('.btn-scroll-rail') &&
                !event.target.closest('.indicateur-rail-piste')
            ) {
                fermerRailResume();
            }
        };
    }

    window.addEventListener('resize', mettreAJourScrollRail);

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            fermerRailResume();
        }
    });
}

// ===== charts.js — Section Catalogue & Stock (Jauges segmentées minimalistes) =====

// Crée une barre de bâtonnets verticaux avec fondu d'opacité sur les 3 derniers actifs
function creerJaugeSegmentee(pourcentage, nbBatonnets, classeConteneur) {
    const conteneur = document.createElement('div');
    conteneur.className = classeConteneur || 'jauge-batonnets mb-5';

    // Borner le pourcentage entre 0 et 100
    let pct = Number(pourcentage) || 0;
    if (pct < 0) pct = 0;
    if (pct > 100) pct = 100;

    const nbActifs = Math.round((pct / 100) * nbBatonnets);

    for (let i = 0; i < nbBatonnets; i++) {
        const baton = document.createElement('span');
        baton.className = 'jauge-batonnet';

        if (i < nbActifs) {
            baton.classList.add('jauge-batonnet-actif');

            // Fondu progressif sur les 3 derniers bâtonnets actifs
            const distanceFin = nbActifs - i;
            if (distanceFin === 1) baton.style.opacity = '0.25';
            else if (distanceFin === 2) baton.style.opacity = '0.50';
            else if (distanceFin === 3) baton.style.opacity = '0.75';
            else baton.style.opacity = '1';
        }

        conteneur.appendChild(baton);
    }

    return conteneur;
}

// Affiche les 3 grandes jauges de catégories + le Top 5 produits vendus
function afficherCatalogueMetriques() {
    const produits = voir(KEYS.PRODUITS);
    const categories = voir(KEYS.CATEGORIES);
    const commandes = voir(KEYS.COMMANDES);

    // 1. KPI : Produits en rupture (stock === 0) et en alerte (stock <= seuilAlerte)
    let nbRupture = 0;
    let nbAlerte = 0;
    let stockTotal = 0;

    for (let i = 0; i < produits.length; i++) {
        const st = Number(produits[i].stock) || 0;
        const seuil = Number(produits[i].seuilAlerte) || 0;
        stockTotal += st;
        if (st === 0) nbRupture++;
        if (st <= seuil) nbAlerte++;
    }

    const elRupture = document.getElementById('kpi-ahmed-rupture');
    const elAlerte = document.getElementById('kpi-ahmed-alerte');
    if (elRupture) elRupture.textContent = nbRupture;
    if (elAlerte) elAlerte.textContent = nbAlerte;

    // 2. Calculer le stock par catégorie et garder les 3 premières
    const stockParCat = {};
    for (let i = 0; i < produits.length; i++) {
        const catId = produits[i].categorieId;
        stockParCat[catId] = (stockParCat[catId] || 0) + (Number(produits[i].stock) || 0);
    }

    const listeCat = [];
    const clesCat = Object.keys(stockParCat);
    for (let i = 0; i < clesCat.length; i++) {
        const catId = clesCat[i];
        let nomCat = 'Autre';
        for (let c = 0; c < categories.length; c++) {
            if (String(categories[c].id) === String(catId)) {
                nomCat = categories[c].nom;
                break;
            }
        }
        listeCat.push({ nom: nomCat, total: stockParCat[catId] });
    }

    listeCat.sort(function (a, b) { return b.total - a.total; });
    const top3Cat = listeCat.slice(0, 3);

    const zoneJauges = document.getElementById('catalogue-jauges-categories');
    if (zoneJauges) {
        zoneJauges.innerHTML = '';

        for (let i = 0; i < top3Cat.length; i++) {
            const item = top3Cat[i];
            const pourcentage = stockTotal > 0 ? Math.round((item.total / stockTotal) * 100) : 0;

            const bloc = document.createElement('div');
            bloc.className = 'bloc-jauge-segmentee';

            // Échelle graduée 0 - 25 - 50 - 75 - 100
            const echelle = document.createElement('div');
            echelle.className = 'flex justify-between text-[10px] text-white/50 mb-2 font-mono';
            echelle.innerHTML = '<span>0</span><span>25</span><span>50</span><span>75</span><span>100</span>';
            bloc.appendChild(echelle);

            // Barre de 20 bâtonnets
            bloc.appendChild(creerJaugeSegmentee(pourcentage, 20, 'jauge-batonnets mb-5'));

            // Grand chiffre clé fin
            const chiffre = document.createElement('div');
            chiffre.className = 'text-5xl font-light tracking-[-0.03em] text-[#F8F5EE] mb-2';
            chiffre.textContent = pourcentage + '%';
            bloc.appendChild(chiffre);

            // Description propre dessous
            const desc = document.createElement('div');
            desc.className = 'text-xs leading-relaxed text-white/65';
            desc.innerHTML =
                '<p class="font-medium text-[#F8F5EE]">' + item.nom + '</p>' +
                '<p>' + item.total + ' unités en stock • Catégorie #' + (i + 1) + ' du catalogue</p>';
            bloc.appendChild(desc);

            zoneJauges.appendChild(bloc);
        }
    }

    // 3. Top 5 produits les plus vendus (avec mini-jauge de 15 bâtonnets)
    const ventesParProd = {};
    for (let i = 0; i < commandes.length; i++) {
        const statut = String(commandes[i].statut || '').toLowerCase();
        if (statut === 'annulée' || statut === 'annulee') continue;
        const lignes = commandes[i].lignes || [];
        for (let j = 0; j < lignes.length; j++) {
            const pId = lignes[j].produitId;
            ventesParProd[pId] = (ventesParProd[pId] || 0) + (Number(lignes[j].quantite) || 0);
        }
    }

    const listeVentes = [];
    const clesProd = Object.keys(ventesParProd);
    for (let i = 0; i < clesProd.length; i++) {
        const pId = clesProd[i];
        let nomProd = 'Produit #' + pId;
        for (let p = 0; p < produits.length; p++) {
            if (String(produits[p].id) === String(pId)) {
                nomProd = produits[p].nom;
                break;
            }
        }
        listeVentes.push({ nom: nomProd, valeur: ventesParProd[pId], unite: 'ventes' });
    }

    listeVentes.sort(function (a, b) { return b.valeur - a.valeur; });
    let top5 = listeVentes.slice(0, 5);

    // Secours si aucune commande : afficher les 5 produits avec le plus de stock
    if (top5.length === 0) {
        const copieProd = produits.slice().sort(function (a, b) {
            return Number(b.stock) - Number(a.stock);
        });
        for (let i = 0; i < copieProd.length && i < 5; i++) {
            top5.push({ nom: copieProd[i].nom, valeur: Number(copieProd[i].stock), unite: 'en stock' });
        }
    }

    const zoneTop5 = document.getElementById('catalogue-top5-produits');
    if (zoneTop5) {
        zoneTop5.innerHTML = '';
        const maxVal = top5.length > 0 && top5[0].valeur > 0 ? top5[0].valeur : 1;

        for (let i = 0; i < top5.length; i++) {
            const prod = top5[i];
            const pct = Math.round((prod.valeur / maxVal) * 100);

            const ligne = document.createElement('div');
            ligne.className = 'grid grid-cols-12 items-center gap-3 text-xs';

            const label = document.createElement('span');
            label.className = 'col-span-5 sm:col-span-4 font-medium text-[#F8F5EE] truncate';
            label.textContent = prod.nom;

            const jaugeWrap = document.createElement('div');
            jaugeWrap.className = 'col-span-4 sm:col-span-6';
            jaugeWrap.appendChild(creerJaugeSegmentee(pct, 15, 'jauge-mini'));

            const val = document.createElement('span');
            val.className = 'col-span-3 sm:col-span-2 text-right font-light text-sm text-[#BEF264] tabular-nums';
            val.textContent = prod.valeur + ' ' + prod.unite;

            ligne.appendChild(label);
            ligne.appendChild(jaugeWrap);
            ligne.appendChild(val);
            zoneTop5.appendChild(ligne);
        }
    }
}

function dessinerPartieAhmed() {
    afficherCatalogueMetriques();
}
