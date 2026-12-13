const Table = {
    init: function (cfg) {

        // ---------- 1. La "mémoire" du tableau ----------
        const colonnes = cfg.columns;
        const filtres = cfg.filters || [];     // NOUVEAU
        let page = 1;                          // la page affichée
        let parPage = 10;                      // lignes par page
        let colonneTri = -1;                   // NOUVEAU : numéro de la colonne triée (-1 = aucune)
        let sens = 1;                          // NOUVEAU : 1 = croissant (A→Z), -1 = décroissant (Z→A)
        let recherche = '';                    // NOUVEAU : le texte tapé dans la recherche
        const choix = [];                      // NOUVEAU : la valeur choisie dans chaque filtre ('' = tous)
        for (let i = 0; i < filtres.length; i++) choix.push('');

        // ---------- 2. Les éléments qui existent déjà dans la page HTML ----------
        const ligneEntetes = document.getElementById('entetes');
        const corps = document.getElementById('corps');
        const champRecherche = document.getElementById('recherche');          // NOUVEAU
        const listesFiltres = [];                                              // NOUVEAU
        for (let i = 0; i < filtres.length; i++) listesFiltres.push(document.getElementById('filtre' + i));

        const canDelete = Boolean(cfg.onDelete) && (typeof estAdmin !== 'function' || estAdmin());
        const hasActions = Boolean(cfg.onView || cfg.onEdit || canDelete);

        // ---------- 3. Écrire les titres des colonnes (une seule fois) ----------
        function construireEntetes() {
            for (let i = 0; i < colonnes.length; i++) {
                const th = document.createElement('th');
                th.textContent = colonnes[i].label + ' ';
                const fleche = document.createElement('span');                     // NOUVEAU : la flèche ▲ ▼
                fleche.className = 'fleche';
                th.appendChild(fleche);
                brancherEntete(th, i);                                             // NOUVEAU : un clic sur le titre trie
                ligneEntetes.appendChild(th);
            }
            if (hasActions) {
                const thActions = document.createElement('th');
                thActions.textContent = 'Actions';
                ligneEntetes.appendChild(thActions);
            }
        }

        // ---------- 4. NOUVEAU : remplir la liste d'un filtre avec les valeurs qui existent dans les données ----------
        function remplirFiltres() {
            for (let i = 0; i < filtres.length; i++) {
                // On range dans "valeurs" chaque valeur différente (sans doublon). Exemple pour "ville" : Rabat, Fès, ...
                const valeurs = [];
                const toutes = cfg.data();
                for (let j = 0; j < toutes.length; j++) {
                    const v = String(toutes[j][filtres[i]]);
                    if (valeurs.indexOf(v) === -1) valeurs.push(v);
                }
                valeurs.sort();

                // On écrit la liste : d'abord "Tous", puis chaque valeur
                listesFiltres[i].innerHTML = '';
                const optionTous = document.createElement('option');
                optionTous.value = '';
                optionTous.textContent = 'Tous';
                listesFiltres[i].appendChild(optionTous);
                for (let j = 0; j < valeurs.length; j++) {
                    const option = document.createElement('option');
                    option.textContent = valeurs[j];
                    listesFiltres[i].appendChild(option);
                }
                listesFiltres[i].value = choix[i];          // on garde le choix de l'utilisateur
            }
        }

        // ---------- 5. NOUVEAU : calculer les lignes à montrer = recherche, puis filtres, puis tri ----------
        function lignesAffichees() {
            let lignes = cfg.data().slice();              // une COPIE, pour ne pas changer les vraies données

            // a) La recherche : on garde les lignes où AU MOINS UNE colonne contient le texte tapé
            if (recherche !== '') {
                const mot = recherche.toLowerCase();        // en minuscules : "CASA" trouve aussi "Casablanca"
                const resultat = [];
                for (let i = 0; i < lignes.length; i++) {
                    let trouve = false;
                    for (let c = 0; c < colonnes.length; c++) {
                        const texte = String(lignes[i][colonnes[c].key]).toLowerCase();
                        if (texte.indexOf(mot) !== -1) trouve = true;     // indexOf = -1 veut dire "pas trouvé"
                    }
                    if (trouve) resultat.push(lignes[i]);
                }
                lignes = resultat;
            }

            // b) Les filtres : pour chaque filtre choisi, on garde les lignes qui ont cette valeur.
            //    Comme on enchaîne, les 2 filtres se COMBINENT (ville = Rabat ET statut = Actif).
            for (let f = 0; f < filtres.length; f++) {
                if (choix[f] === '') continue;              // "Tous" : on ne filtre pas
                const resultat = [];
                for (let i = 0; i < lignes.length; i++) {
                    if (String(lignes[i][filtres[f]]) === choix[f]) resultat.push(lignes[i]);
                }
                lignes = resultat;
            }

            // c) Le tri : sort() compare les lignes deux par deux
            if (colonneTri !== -1) {
                const cle = colonnes[colonneTri].key;
                lignes.sort(function (a, b) {
                    let resultat;
                    if (typeof a[cle] === 'number') resultat = a[cle] - b[cle];                  // nombres : une soustraction
                    else resultat = String(a[cle]).localeCompare(String(b[cle]), 'fr');          // textes : ordre alphabétique
                    return resultat * sens;                    // sens = -1 inverse l'ordre
                });
            }
            return lignes;
        }

        // ---------- 6. Afficher le tableau ----------
        function afficher() {
            remplirFiltres();                              // NOUVEAU
            const lignes = lignesAffichees();              // NOUVEAU : on utilise les lignes recherchées, filtrées et triées

            const nbPages = Math.max(1, Math.ceil(lignes.length / parPage));
            if (page > nbPages) page = nbPages;
            const debut = (page - 1) * parPage;
            const lignesDeLaPage = lignes.slice(debut, debut + parPage);

            corps.innerHTML = '';
            if (lignesDeLaPage.length === 0) {             // NOUVEAU : message quand il n'y a aucun résultat
                const tr = document.createElement('tr');
                const td = document.createElement('td');
                td.colSpan = colonnes.length + (hasActions ? 1 : 0);
                td.className = 'vide';
                td.textContent = 'Aucun résultat';
                tr.appendChild(td);
                corps.appendChild(tr);
            }
            for (let i = 0; i < lignesDeLaPage.length; i++) {
                const tr = document.createElement('tr');
                const item = lignesDeLaPage[i];
                for (let c = 0; c < colonnes.length; c++) {
                    const td = document.createElement('td');
                    td.textContent = item[colonnes[c].key];
                    tr.appendChild(td);
                }
                if (hasActions) {
                    const tdActions = document.createElement('td');
                    tdActions.className = 'actions';
                    if (cfg.onView) {
                        const btnVoir = document.createElement('button');
                        btnVoir.type = 'button';
                        btnVoir.textContent = 'Voir';
                        btnVoir.className = 'btn-voir';
                        btnVoir.onclick = function () { cfg.onView(item); };
                        tdActions.appendChild(btnVoir);
                    }
                    if (cfg.onEdit) {
                        const btnModifier = document.createElement('button');
                        btnModifier.type = 'button';
                        btnModifier.textContent = 'Modifier';
                        btnModifier.className = 'btn-modifier';
                        btnModifier.onclick = function () { cfg.onEdit(item); };
                        tdActions.appendChild(btnModifier);
                    }
                    if (canDelete) {
                        const btnSupprimer = document.createElement('button');
                        btnSupprimer.type = 'button';
                        btnSupprimer.textContent = 'Supprimer';
                        btnSupprimer.className = 'btn-supprimer';
                        btnSupprimer.onclick = function () { cfg.onDelete(item); };
                        tdActions.appendChild(btnSupprimer);
                    }
                    tr.appendChild(tdActions);
                }
                corps.appendChild(tr);
            }

            document.getElementById('info').textContent = lignes.length + ' entrées';
            document.getElementById('numero-page').textContent = page;
            document.getElementById('precedent').disabled = (page === 1);
            document.getElementById('suivant').disabled = (page === nbPages);

            const boutonsTaille = document.querySelectorAll('[data-taille]');
            for (let i = 0; i < boutonsTaille.length; i++) {
                if (Number(boutonsTaille[i].dataset.taille) === parPage) boutonsTaille[i].classList.add('actif');
                else boutonsTaille[i].classList.remove('actif');
            }

            // la flèche ▲ ou ▼ sur la colonne triée
            const fleches = ligneEntetes.querySelectorAll('.fleche');
            for (let i = 0; i < fleches.length; i++) {
                let symbole = '';
                if (i === colonneTri) symbole = (sens === 1) ? '▲' : '▼';
                fleches[i].textContent = symbole;
            }
        }

        // ---------- 7. Réagir aux actions : on change la mémoire, puis on réaffiche ----------
        function brancherTaille(bouton) {
            bouton.onclick = function () {
                parPage = Number(bouton.dataset.taille);
                page = 1;
                afficher();
            };
        }
        const boutonsTaille = document.querySelectorAll('[data-taille]');
        for (let i = 0; i < boutonsTaille.length; i++) brancherTaille(boutonsTaille[i]);

        document.getElementById('precedent').onclick = function () { page = page - 1; afficher(); };
        document.getElementById('suivant').onclick = function () { page = page + 1; afficher(); };

        // la recherche. "oninput" se déclenche à CHAQUE lettre tapée = recherche instantanée
        champRecherche.oninput = function () {
            recherche = champRecherche.value;
            page = 1;                                     // on revient à la page 1
            afficher();
        };

        // un filtre change
        function brancherFiltre(i) {
            listesFiltres[i].onchange = function () {
                choix[i] = listesFiltres[i].value;
                page = 1;
                afficher();
            };
        }
        for (let i = 0; i < filtres.length; i++) brancherFiltre(i);

        // un clic sur le titre d'une colonne
        function brancherEntete(th, numero) {
            th.onclick = function () {
                if (colonneTri === numero) sens = -sens;    // même colonne : on inverse l'ordre
                else { colonneTri = numero; sens = 1; }     // autre colonne : on trie dans l'ordre croissant
                afficher();
            };
        }

        // ---------- 7b. Export CSV des lignes affichées (filtrées + triées) ----------
        function exporterCSV(nomFichier) {
            const lignes = lignesAffichees();
            const entetes = [];
            for (let c = 0; c < colonnes.length; c++) {
                entetes.push('"' + String(colonnes[c].label).replace(/"/g, '""') + '"');
            }
            const contenu = [entetes.join(';')];
            for (let i = 0; i < lignes.length; i++) {
                const valeurs = [];
                for (let c = 0; c < colonnes.length; c++) {
                    const val = lignes[i][colonnes[c].key];
                    valeurs.push('"' + String(val === undefined || val === null ? '' : val).replace(/"/g, '""') + '"');
                }
                contenu.push(valeurs.join(';'));
            }
            const blob = new Blob(['\uFEFF' + contenu.join('\n')], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const lien = document.createElement('a');
            lien.href = url;
            lien.download = nomFichier || cfg.csvFilename || 'export.csv';
            document.body.appendChild(lien);
            lien.click();
            document.body.removeChild(lien);
            URL.revokeObjectURL(url);
        }

        const btnExport = document.getElementById('export-csv');
        if (btnExport) {
            btnExport.onclick = function () { exporterCSV(); };
        }

        // ---------- 8. Démarrage ----------
        construireEntetes();
        afficher();
        return { refresh: afficher, exportCSV: exporterCSV };
    }
};
