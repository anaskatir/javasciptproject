// ===== table.js — ÉTAPE 3 (Jour 3) : version COMPLÈTE =====
// affiche le texte dans une pastille colorée

const Table = {
    init: function (cfg) {

        // ---------- 1. La "mémoire" du tableau ----------
        const colonnes = cfg.columns;
        const filtres = cfg.filters || [];
        const actions = cfg.actions || {};         // NOUVEAU
        let page = 1;
        let parPage = 10;
        let colonneTri = -1;
        let sens = 1;
        let recherche = '';
        const choix = [];
        for (let i = 0; i < filtres.length; i++) choix.push('');

        // ---------- 2. Les éléments qui existent déjà dans la page HTML ----------
        const ligneEntetes = document.getElementById('entetes');
        const corps = document.getElementById('corps');
        const champRecherche = document.getElementById('recherche');
        const compteur = document.getElementById('compteur');                 // NOUVEAU : le "(50)" du titre
        const listesFiltres = [];
        for (let i = 0; i < filtres.length; i++) listesFiltres.push(document.getElementById('filtre' + i));

        // ---------- 3. NOUVEAU : petites fonctions utiles ----------

        // Le texte qu'on VOIT dans une cellule (sert pour l'affichage, la recherche et le CSV)
        function texteAffiche(ligne, colonne) {
            if (colonne.format) return String(colonne.format(ligne));      // ex. "2026-03-15" devient "15/03/2026"
            return String(ligne[colonne.key]);
        }

        // "En attente" devient "en-attente" (le CSS donne une couleur à la classe badge-en-attente)
        function nomDeClasse(texte) {
            return texte.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ /g, '-');
        }

        // Fabrique une cellule <td>, avec un badge si la colonne le demande
        function creerCellule(ligne, colonne) {
            const cellule = document.createElement('td');
            const texte = texteAffiche(ligne, colonne);
            if (colonne.badge) {
                const badge = document.createElement('span');
                badge.className = 'badge badge-' + nomDeClasse(texte);
                badge.textContent = texte;
                cellule.appendChild(badge);
            } else {
                cellule.textContent = texte;
            }
            return cellule;
        }

        // Fabrique un bouton d'action (👁 ✎ 🗑). Au clic, on appelle la fonction donnée par la page, avec la ligne.
        function creerBoutonAction(icone, titre, classe, fonction, ligne) {
            const bouton = document.createElement('button');
            bouton.type = 'button';
            bouton.className = 'bouton-icone ' + classe;
            bouton.textContent = icone;
            bouton.title = titre;
            bouton.onclick = function () { fonction(ligne); };
            return bouton;
        }

        // ---------- 4. Écrire les titres des colonnes (une seule fois) ----------
        function construireEntetes() {
            for (let i = 0; i < colonnes.length; i++) {
                const th = document.createElement('th');
                th.textContent = colonnes[i].label + ' ';
                const fleche = document.createElement('span');
                fleche.className = 'fleche';
                th.appendChild(fleche);
                brancherEntete(th, i);
                ligneEntetes.appendChild(th);
            }
            const thActions = document.createElement('th');                      // NOUVEAU : la colonne "Actions"
            thActions.className = 'colonne-actions';
            thActions.textContent = 'Actions';
            ligneEntetes.appendChild(thActions);
        }

        // ---------- 5. Remplir les listes des filtres ----------
        function remplirFiltres() {
            for (let i = 0; i < filtres.length; i++) {
                const valeurs = [];
                const toutes = cfg.data();
                for (let j = 0; j < toutes.length; j++) {
                    const v = String(toutes[j][filtres[i]]);
                    if (valeurs.indexOf(v) === -1) valeurs.push(v);
                }
                valeurs.sort();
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
                listesFiltres[i].value = choix[i];
            }
        }

        // ---------- 6. Calculer les lignes à montrer : recherche, filtres, tri ----------
        function lignesAffichees() {
            let lignes = cfg.data().slice();

            if (recherche !== '') {
                const mot = recherche.toLowerCase();
                const resultat = [];
                for (let i = 0; i < lignes.length; i++) {
                    let trouve = false;
                    for (let c = 0; c < colonnes.length; c++) {
                        // NOUVEAU : on cherche dans le texte AFFICHÉ (donc "15/03" trouve une date)
                        if (texteAffiche(lignes[i], colonnes[c]).toLowerCase().indexOf(mot) !== -1) trouve = true;
                    }
                    if (trouve) resultat.push(lignes[i]);
                }
                lignes = resultat;
            }

            for (let f = 0; f < filtres.length; f++) {
                if (choix[f] === '') continue;
                const resultat = [];
                for (let i = 0; i < lignes.length; i++) {
                    if (String(lignes[i][filtres[f]]) === choix[f]) resultat.push(lignes[i]);
                }
                lignes = resultat;
            }

            if (colonneTri !== -1) {
                const cle = colonnes[colonneTri].key;
                lignes.sort(function (a, b) {
                    let resultat;
                    if (typeof a[cle] === 'number') resultat = a[cle] - b[cle];
                    else resultat = String(a[cle]).localeCompare(String(b[cle]), 'fr');
                    return resultat * sens;
                });
            }
            return lignes;
        }

        // ---------- 7. Afficher le tableau ----------
        function afficher() {
            remplirFiltres();
            const lignes = lignesAffichees();

            const nbPages = Math.max(1, Math.ceil(lignes.length / parPage));
            if (page > nbPages) page = nbPages;
            const debut = (page - 1) * parPage;
            const lignesDeLaPage = lignes.slice(debut, debut + parPage);

            corps.innerHTML = '';
            if (lignesDeLaPage.length === 0) {
                const tr = document.createElement('tr');
                const td = document.createElement('td');
                td.colSpan = colonnes.length + 1;
                td.className = 'vide';
                td.textContent = 'Aucun résultat';
                tr.appendChild(td);
                corps.appendChild(tr);
            }
            for (let i = 0; i < lignesDeLaPage.length; i++) {
                const ligne = lignesDeLaPage[i];
                const tr = document.createElement('tr');
                for (let c = 0; c < colonnes.length; c++) tr.appendChild(creerCellule(ligne, colonnes[c]));   // NOUVEAU

                // NOUVEAU : la dernière cellule contient les boutons. Un bouton n'existe que si la page a donné sa fonction.
                const celluleActions = document.createElement('td');
                celluleActions.className = 'cellule-actions';
                if (actions.view) celluleActions.appendChild(creerBoutonAction('👁', 'Voir détails', '', actions.view, ligne));
                if (actions.edit) celluleActions.appendChild(creerBoutonAction('✎', 'Modifier', '', actions.edit, ligne));
                if (actions.remove) celluleActions.appendChild(creerBoutonAction('🗑', 'Supprimer', 'btn-supprimer', actions.remove, ligne));
                tr.appendChild(celluleActions);
                corps.appendChild(tr);
            }

            if (compteur) compteur.textContent = '(' + cfg.data().length + ')';       // NOUVEAU : "Clients (50)"
            document.getElementById('info').textContent = lignes.length + ' entrées';
            document.getElementById('numero-page').textContent = page;
            document.getElementById('precedent').disabled = (page === 1);
            document.getElementById('suivant').disabled = (page === nbPages);

            const boutonsTaille = document.querySelectorAll('[data-taille]');
            for (let i = 0; i < boutonsTaille.length; i++) {
                if (Number(boutonsTaille[i].dataset.taille) === parPage) boutonsTaille[i].classList.add('actif');
                else boutonsTaille[i].classList.remove('actif');
            }

            const fleches = ligneEntetes.querySelectorAll('.fleche');
            for (let i = 0; i < fleches.length; i++) {
                let symbole = '';
                if (i === colonneTri) symbole = (sens === 1) ? '▲' : '▼';
                fleches[i].textContent = symbole;
            }
        }

        // ---------- 8. NOUVEAU : l'export CSV (les lignes filtrées, séparées par des ;) ----------
        function exporterCSV() {
            const lignes = lignesAffichees();                  // seulement ce qui est affiché après recherche et filtres

            // Première ligne : les titres des colonnes
            const entete = [];
            for (let c = 0; c < colonnes.length; c++) entete.push(colonnes[c].label);
            let texte = entete.join(';') + '\n';

            // Puis une ligne par client. Chaque valeur est entre guillemets ; un guillemet à l'intérieur est doublé.
            for (let i = 0; i < lignes.length; i++) {
                const cellules = [];
                for (let c = 0; c < colonnes.length; c++) {
                    cellules.push('"' + texteAffiche(lignes[i], colonnes[c]).replace(/"/g, '""') + '"');
                }
                texte += cellules.join(';') + '\n';
            }

            // On fabrique un fichier en mémoire, puis on "clique" sur un lien invisible pour le télécharger.
            // \ufeff est un petit marqueur qui permet à Excel d'afficher correctement les accents.
            const fichier = new Blob(['\ufeff' + texte], { type: 'text/csv;charset=utf-8' });
            const lien = document.createElement('a');
            lien.href = URL.createObjectURL(fichier);
            lien.download = (cfg.csvName || 'export') + '.csv';
            lien.click();
        }

        // ---------- 9. Réagir aux actions de l'utilisateur ----------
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

        champRecherche.oninput = function () {
            recherche = champRecherche.value;
            page = 1;
            afficher();
        };

        function brancherFiltre(i) {
            listesFiltres[i].onchange = function () {
                choix[i] = listesFiltres[i].value;
                page = 1;
                afficher();
            };
        }
        for (let i = 0; i < filtres.length; i++) brancherFiltre(i);

        function brancherEntete(th, numero) {
            th.onclick = function () {
                if (colonneTri === numero) sens = -sens;
                else { colonneTri = numero; sens = 1; }
                afficher();
            };
        }

        document.getElementById('bouton-csv').onclick = exporterCSV;      // NOUVEAU

        // ---------- 10. Démarrage ----------
        construireEntetes();
        afficher();
        return { refresh: afficher };     // la page rappelle refresh() après un ajout, une modification ou une suppression
    }
};
