/* ===== table.js — ÉTAPE 1 (Jour 1) : afficher le tableau + la pagination 10 / 25 / 50 =====

   À quoi ça sert ?
   Les 6 pages du projet (clients, commandes, produits...) ont besoin d'un tableau.
   Au lieu de l'écrire 6 fois, on l'écrit UNE fois ici, et chaque page l'utilise comme ça :

   const tableau = Table.init({
     data: function () { return voir(KEYS.CLIENTS); },     // d'où viennent les lignes
     columns: [ { key: 'nom', label: 'Nom' }, ... ]        // les colonnes à afficher
   });
*/

const Table = {
    init: function (cfg) {

        // ---------- 1. La "mémoire" du tableau ----------
        const colonnes = cfg.columns;
        let page = 1;          // la page affichée (on commence à la page 1)
        let parPage = 10;      // le nombre de lignes par page (10 au départ)

        // ---------- 2. Les éléments qui existent déjà dans la page HTML ----------
        const ligneEntetes = document.getElementById('entetes');     // la ligne des titres de colonnes
        const corps = document.getElementById('corps');              // la zone où on met les lignes

        // ---------- 3. Écrire les titres des colonnes (une seule fois) ----------
        function construireEntetes() {
            for (let i = 0; i < colonnes.length; i++) {
                const th = document.createElement('th');
                th.textContent = colonnes[i].label;
                ligneEntetes.appendChild(th);
            }
        }

        // ---------- 4. Afficher le tableau ----------
        function afficher() {
            const lignes = cfg.data();                                       // toutes les lignes

            // Combien de pages ? Exemple : 50 lignes, 10 par page = 5 pages
            const nbPages = Math.max(1, Math.ceil(lignes.length / parPage));
            if (page > nbPages) page = nbPages;

            // On garde seulement les lignes de la page courante
            // Page 2 avec 10 par page : on commence à la ligne 10 (la 11e) et on prend 10 lignes
            const debut = (page - 1) * parPage;
            const lignesDeLaPage = lignes.slice(debut, debut + parPage);

            // On efface l'ancien contenu, puis on écrit chaque ligne
            corps.innerHTML = '';
            for (let i = 0; i < lignesDeLaPage.length; i++) {
                const tr = document.createElement('tr');
                for (let c = 0; c < colonnes.length; c++) {
                    const td = document.createElement('td');
                    td.textContent = lignesDeLaPage[i][colonnes[c].key];          // exemple : la valeur de "nom"
                    tr.appendChild(td);
                }
                corps.appendChild(tr);
            }

            // Les informations sous le tableau
            document.getElementById('info').textContent = lignes.length + ' entrées';
            document.getElementById('numero-page').textContent = page;
            document.getElementById('precedent').disabled = (page === 1);          // pas de page avant la 1
            document.getElementById('suivant').disabled = (page === nbPages);      // pas de page après la dernière

            // Le bouton 10 / 25 / 50 choisi est mis en évidence
            const boutonsTaille = document.querySelectorAll('[data-taille]');
            for (let i = 0; i < boutonsTaille.length; i++) {
                if (Number(boutonsTaille[i].dataset.taille) === parPage) boutonsTaille[i].classList.add('actif');
                else boutonsTaille[i].classList.remove('actif');
            }
        }

        // ---------- 5. Réagir aux clics : on change la mémoire, puis on réaffiche ----------
        function brancherTaille(bouton) {
            bouton.onclick = function () {
                parPage = Number(bouton.dataset.taille);      // 10, 25 ou 50
                page = 1;                                     // on revient à la première page
                afficher();
            };
        }
        const boutonsTaille = document.querySelectorAll('[data-taille]');
        for (let i = 0; i < boutonsTaille.length; i++) brancherTaille(boutonsTaille[i]);

        document.getElementById('precedent').onclick = function () { page = page - 1; afficher(); };
        document.getElementById('suivant').onclick = function () { page = page + 1; afficher(); };

        // ---------- 6. Démarrage ----------
        construireEntetes();
        afficher();
        return { refresh: afficher };       // la page pourra rappeler refresh() après un changement
    }
};
