// ===== animations.js — Apparition au scroll & titres lettre par lettre (Anas) =====

// Découpe le texte statique de chaque .texte-anime-char mot par mot puis lettre par lettre
function preparerTexteParCaractere() {
    const titres = document.querySelectorAll('.texte-anime-char');

    for (let t = 0; t < titres.length; t++) {
        const element = titres[t];

        // Éviter de découper deux fois le même titre
        if (element.getAttribute('data-char-pret') === 'oui') {
            continue;
        }

        // Conserver le texte complet pour l'accessibilité (lecteurs d'écran)
        const texteComplet = element.textContent.trim();
        if (texteComplet !== '') {
            element.setAttribute('aria-label', texteComplet);
        }

        // Copier les nœuds enfants pour ne traiter que les nœuds texte statiques
        const noeuds = [];
        for (let n = 0; n < element.childNodes.length; n++) {
            noeuds.push(element.childNodes[n]);
        }

        let indexLettre = 0;

        for (let n = 0; n < noeuds.length; n++) {
            const noeud = noeuds[n];

            // Sécurité : ne jamais toucher un élément HTML enfant (ex: <span id="...">)
            if (noeud.nodeType !== 3) {
                continue;
            }

            const texteBrut = noeud.nodeValue;
            if (!texteBrut || texteBrut.trim() === '') {
                continue;
            }

            const fragment = document.createDocumentFragment();

            // Garder l'espace éventuel au début du texte
            if (texteBrut.charAt(0) === ' ') {
                fragment.appendChild(document.createTextNode(' '));
            }

            const mots = texteBrut.trim().split(/\s+/);

            for (let m = 0; m < mots.length; m++) {
                const mot = mots[m];

                // Envelopper chaque mot pour éviter qu'il ne soit coupé en deux sur mobile
                const spanMot = document.createElement('span');
                spanMot.className = 'mot-anime';
                spanMot.setAttribute('aria-hidden', 'true');

                for (let c = 0; c < mot.length; c++) {
                    const spanLettre = document.createElement('span');
                    spanLettre.className = 'char-fade';
                    spanLettre.style.transitionDelay = (indexLettre * 22) + 'ms';
                    spanLettre.textContent = mot.charAt(c);
                    spanMot.appendChild(spanLettre);
                    indexLettre++;
                }

                fragment.appendChild(spanMot);

                // Ajouter un espace normal entre deux mots
                if (m < mots.length - 1) {
                    fragment.appendChild(document.createTextNode(' '));
                    indexLettre++;
                }
            }

            // Garder l'espace éventuel à la fin du texte
            if (texteBrut.charAt(texteBrut.length - 1) === ' ') {
                fragment.appendChild(document.createTextNode(' '));
            }

            element.replaceChild(fragment, noeud);
        }

        element.setAttribute('data-char-pret', 'oui');
    }
}

// Déclenche l'apparition douce des sections au scroll avec IntersectionObserver
function activerAnimationsScroll() {
    preparerTexteParCaractere();

    const sections = document.querySelectorAll('.section-reveal');
    if (sections.length === 0) return;

    // Sécurité : si le navigateur ne supporte pas IntersectionObserver, tout afficher
    if (!('IntersectionObserver' in window)) {
        for (let i = 0; i < sections.length; i++) {
            sections[i].classList.add('visible');
        }
        return;
    }

    const observateur = new IntersectionObserver(function (entrees, obs) {
        for (let i = 0; i < entrees.length; i++) {
            const entree = entrees[i];
            if (entree.isIntersecting) {
                entree.target.classList.add('visible');
                obs.unobserve(entree.target);
            }
        }
    }, {
        threshold: 0.12
    });

    // Double requestAnimationFrame pour garantir que la transition CSS joue dès le premier rendu
    requestAnimationFrame(function () {
        requestAnimationFrame(function () {
            for (let i = 0; i < sections.length; i++) {
                const section = sections[i];
                const position = section.getBoundingClientRect();

                // Les sections déjà visibles en haut de l'écran s'animent immédiatement sans scroller
                if (position.top < window.innerHeight * 0.92 && position.bottom > 0) {
                    section.classList.add('visible');
                } else {
                    observateur.observe(section);
                }
            }
        });
    });
}
