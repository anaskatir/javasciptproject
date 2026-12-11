const KEYS = Object.freeze({
  CATEGORIES: "app_categories",
  PRODUITS: "app_produits",
  CLIENTS: "app_clients",
  COMMANDES: "app_commandes",
  UTILISATEURS: "app_utilisateurs",
  FACTURES: "app_factures",
  SESSION: "app_session",
});

function voir(cle) {
  return JSON.parse(localStorage.getItem(cle)) || [];
}

function ajouter(cle, element) {
  const liste = voir(cle);
  liste.push(element);
  localStorage.setItem(cle, JSON.stringify(liste));
}

function supprimer(cle, id) {
  const liste = voir(cle);
  const nouvelle = liste.filter((element) => String(element.id) !== String(id));
  localStorage.setItem(cle, JSON.stringify(nouvelle));
}

function modifier(cle, id, changements) {
  const liste = voir(cle);
  const position = liste.findIndex((element) => String(element.id) === String(id));
  if (position === -1) return false;
  liste[position] = { ...liste[position], ...changements };
  localStorage.setItem(cle, JSON.stringify(liste));
  return true;
}

function chercher(cle, id) {
  const liste = voir(cle);
  return liste.find((element) => String(element.id) === String(id)) || null;
}

function vider(cle) {
  localStorage.setItem(cle, "[]");
}

async function initialiser(cle, fichier) {
  if (localStorage.getItem(cle) !== null) return;
  try {
    const reponse = await fetch(fichier);
    if (!reponse.ok) return;
    const donnees = await reponse.json();
    localStorage.setItem(cle, JSON.stringify(donnees));
  } catch (err) {
    console.warn(`Impossible d'initialiser ${cle} depuis ${fichier}`, err);
  }
}

async function demarrer(basePath = "data") {
  await Promise.all([
    initialiser(KEYS.CATEGORIES, `${basePath}/categories.json`),
    initialiser(KEYS.PRODUITS, `${basePath}/produits.json`),
    initialiser(KEYS.CLIENTS, `${basePath}/clients.json`),
    initialiser(KEYS.COMMANDES, `${basePath}/commandes.json`),
    initialiser(KEYS.UTILISATEURS, `${basePath}/utilisateurs.json`),
    initialiser(KEYS.FACTURES, `${basePath}/factures.json`),
  ]);
}
