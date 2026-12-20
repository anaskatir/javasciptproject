// ===== table.js — Version unifiée (Anas, Ahmed, Mohammed) =====
// Gère : recherche instantanée, 2 filtres combinables, tri par colonne,
// pagination (10/25/50), badges, formatage, actions (onView/onEdit/onDelete et actions.*),
// contrôle des rôles (estAdmin) et export CSV.

const Table = {
    init: function (cfg) {

        // ---------- 1. La "mémoire" du tableau ----------
        const colonnes = cfg.columns;
        const filtres = cfg.filters || [];
        const actions = cfg.actions || null;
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
        const compteur = document.getElementById('compteur');
        const listesFiltres = [];
        for (let i = 0; i < filtres.length; i++) {
            listesFiltres.push(document.getElementById('filtre' + i));
        }

        // Contrôle des rôles : seul un Admin a accès aux actions (Voir, Modifier, Supprimer)
        const estAutoriseActions = (typeof estAdmin !== 'function' || estAdmin());
        const onViewBrut = actions ? actions.view : cfg.onView;
        const onEditBrut = actions ? actions.edit : cfg.onEdit;
        const onDeleteBrut = actions ? actions.remove : cfg.onDelete;
        const onView = (onViewBrut && estAutoriseActions) ? onViewBrut : null;
        const onEdit = (onEditBrut && estAutoriseActions) ? onEditBrut : null;
        const onDelete = (onDeleteBrut && estAutoriseActions) ? onDeleteBrut : null;
        const hasActions = Boolean(onView || onEdit || onDelete);

        // ---------- 3. Petites fonctions utiles ----------

        // Texte affiché dans une cellule (sert pour l'affichage, la recherche et le CSV)
        function texteAffiche(ligne, colonne) {
            if (colonne.format) return String(colonne.format(ligne));
            const val = ligne[colonne.key];
            if (val === undefined || val === null) return '';
            return String(val);
        }

        // "En attente" devient "en-attente" pour la classe CSS du badge
        function nomDeClasse(texte) {
            return texte.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ /g, '-');
        }

        // Fabrique une cellule <td>, avec un badge si colonne.badge est vrai
        function creerCellule(ligne, colonne) {
            const cellule = document.createElement('td');
            const texte = texteAffiche(ligne, colonne);
            if (colonne.badge) {
                const badge = document.createElement('span');
                badge.className = 'badge badge-' + nomDeClasse(texte);
                badge.textContent = texte;
                cellule.appendChild(badge);
            } else if (colonne.html) {
                cellule.innerHTML = texte;
            } else {
                cellule.textContent = texte;
            }
            return cellule;
        }

        // Fabrique un bouton d'action texte harmonisé (Voir / Modifier / Supprimer)
        function creerBoutonTexte(texte, classe, fonction, ligne) {
            const bouton = document.createElement('button');
            bouton.type = 'button';
            bouton.className = classe;
            bouton.textContent = texte;
            bouton.onclick = function () { fonction(ligne); };
            return bouton;
        }

        // ---------- 4. Écrire les titres des colonnes (une seule fois) ----------
        function construireEntetes() {
            ligneEntetes.innerHTML = '';
            for (let i = 0; i < colonnes.length; i++) {
                const th = document.createElement('th');
                th.textContent = colonnes[i].label + ' ';
                const fleche = document.createElement('span');
                fleche.className = 'fleche';
                th.appendChild(fleche);
                brancherEntete(th, i);
                ligneEntetes.appendChild(th);
            }
            if (hasActions) {
                const thActions = document.createElement('th');
                thActions.textContent = 'Actions';
                ligneEntetes.appendChild(thActions);
            }
        }

        // ---------- 5. Remplir les listes des filtres ----------
        function remplirFiltres() {
            const toutes = cfg.data();
            for (let i = 0; i < filtres.length; i++) {
                if (!listesFiltres[i]) continue;
                const valeurs = [];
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
                    option.value = valeurs[j];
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
                        if (texteAffiche(lignes[i], colonnes[c]).toLowerCase().indexOf(mot) !== -1) {
                            trouve = true;
                        }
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
                    if (typeof a[cle] === 'number' && typeof b[cle] === 'number') {
                        resultat = a[cle] - b[cle];
                    } else {
                        resultat = String(a[cle]).localeCompare(String(b[cle]), 'fr');
                    }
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
                td.colSpan = colonnes.length + (hasActions ? 1 : 0);
                td.className = 'vide';
                td.textContent = 'Aucun résultat';
                tr.appendChild(td);
                corps.appendChild(tr);
            }

            for (let i = 0; i < lignesDeLaPage.length; i++) {
                const ligne = lignesDeLaPage[i];
                const tr = document.createElement('tr');
                for (let c = 0; c < colonnes.length; c++) {
                    tr.appendChild(creerCellule(ligne, colonnes[c]));
                }

                if (hasActions) {
                    const tdActions = document.createElement('td');
                    tdActions.className = 'actions';
                    if (onView) tdActions.appendChild(creerBoutonTexte('Voir', 'btn-voir', onView, ligne));
                    if (onEdit) tdActions.appendChild(creerBoutonTexte('Modifier', 'btn-modifier', onEdit, ligne));
                    if (onDelete) tdActions.appendChild(creerBoutonTexte('Supprimer', 'btn-supprimer', onDelete, ligne));
                    tr.appendChild(tdActions);
                }
                corps.appendChild(tr);
            }

            if (compteur) compteur.textContent = '(' + cfg.data().length + ')';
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

            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        }

        // ---------- 8. Export CSV des lignes affichées (filtrées + triées) ----------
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
                    valeurs.push('"' + texteAffiche(lignes[i], colonnes[c]).replace(/"/g, '""') + '"');
                }
                contenu.push(valeurs.join(';'));
            }

            const nomFinal = nomFichier || cfg.csvFilename || ((cfg.csvName || 'export') + '.csv');
            const blob = new Blob(['\uFEFF' + contenu.join('\n')], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const lien = document.createElement('a');
            lien.href = url;
            lien.download = nomFinal;
            document.body.appendChild(lien);
            lien.click();
            document.body.removeChild(lien);
            URL.revokeObjectURL(url);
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

        if (champRecherche) {
            champRecherche.oninput = function () {
                recherche = champRecherche.value;
                page = 1;
                afficher();
            };
        }

        function brancherFiltre(i) {
            if (!listesFiltres[i]) return;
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

        const btnExport = document.getElementById('export-csv') || document.getElementById('bouton-csv');
        if (btnExport) {
            btnExport.onclick = function () { exporterCSV(); };
        }

        // ---------- 10. Démarrage ----------
        construireEntetes();
        afficher();
        return { refresh: afficher, exportCSV: exporterCSV };
    },

    // ---------- 11. Modale partagée (confirmation suppression & messages) ----------
    obtenirModaleConfirmation: function () {
        let overlay = document.getElementById('modal-confirmation-globale');
        if (overlay) return overlay;

        overlay = document.createElement('div');
        overlay.id = 'modal-confirmation-globale';
        overlay.className = 'hidden fixed inset-0 z-50 bg-[#0F2922]/50 backdrop-blur-sm flex items-center justify-center p-4';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.innerHTML =
            '<div class="modal-verre w-full max-w-md p-6">' +
                '<h2 id="modal-conf-titre" class="text-lg font-bold text-[#D82C0D] mb-2"></h2>' +
                '<p id="modal-conf-message" class="text-sm text-[#0F2922] mb-4"></p>' +
                '<div class="flex justify-end gap-2">' +
                    '<button type="button" id="modal-conf-annuler" class="btn-verre">Annuler</button>' +
                    '<button type="button" id="modal-conf-valider" class="btn-danger-pilule">Confirmer la suppression</button>' +
                    '<button type="button" id="modal-conf-fermer" class="btn-pilule" hidden>Fermer</button>' +
                '</div>' +
            '</div>';

        document.body.appendChild(overlay);

        function fermerModale() {
            overlay.classList.add('hidden');
        }

        overlay.addEventListener('click', function (event) {
            if (event.target === overlay) fermerModale();
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && !overlay.classList.contains('hidden')) {
                fermerModale();
            }
        });

        return overlay;
    },

    confirmerSuppression: function (titre, message, surConfirmer) {
        const overlay = Table.obtenirModaleConfirmation();
        const elTitre = document.getElementById('modal-conf-titre');
        const elMessage = document.getElementById('modal-conf-message');
        const btnAnnuler = document.getElementById('modal-conf-annuler');
        const btnValider = document.getElementById('modal-conf-valider');
        const btnFermer = document.getElementById('modal-conf-fermer');

        elTitre.textContent = titre;
        elMessage.textContent = message;
        btnAnnuler.hidden = false;
        btnValider.hidden = false;
        btnFermer.hidden = true;

        btnAnnuler.onclick = function () {
            overlay.classList.add('hidden');
        };
        btnValider.onclick = function () {
            overlay.classList.add('hidden');
            if (typeof surConfirmer === 'function') surConfirmer();
        };

        overlay.classList.remove('hidden');
    },

    afficherMessage: function (titre, message) {
        const overlay = Table.obtenirModaleConfirmation();
        const elTitre = document.getElementById('modal-conf-titre');
        const elMessage = document.getElementById('modal-conf-message');
        const btnAnnuler = document.getElementById('modal-conf-annuler');
        const btnValider = document.getElementById('modal-conf-valider');
        const btnFermer = document.getElementById('modal-conf-fermer');

        elTitre.textContent = titre;
        elMessage.textContent = message;
        btnAnnuler.hidden = true;
        btnValider.hidden = true;
        btnFermer.hidden = false;

        btnFermer.onclick = function () {
            overlay.classList.add('hidden');
        };

        overlay.classList.remove('hidden');
    }
};
