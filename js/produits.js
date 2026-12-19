let table = null
let idASupprimer = null
const $ = (id) => document.getElementById(id)

function getNomCategorie(id) {
  const cat = chercher(KEYS.CATEGORIES, id)
  return cat ? cat.nom : "Sans catégorie"
}

function getEtatStock(stock, seuil) {
  if (Number(stock) === 0) return "Rupture"
  if (Number(stock) <= Number(seuil)) return "Alerte"
  return "OK"
}

function remplirSelectCategories() {
  const options = voir(KEYS.CATEGORIES).map((c) => `<option value="${c.id}">${c.icone} ${c.nom}</option>`).join("")
  $("prod-categorie").innerHTML = '<option value="">-- Choisir une catégorie --</option>' + options
}

function chargerProduitsTableau() {
  return voir(KEYS.PRODUITS).map((p) => ({
    ...p,
    categorieNom: getNomCategorie(p.categorieId),
    etatStock: getEtatStock(p.stock, p.seuilAlerte)
  }))
}

function mettreAJourAlertes() {
  const nb = voir(KEYS.PRODUITS).filter((p) => Number(p.stock) <= Number(p.seuilAlerte)).length
  const badge = $("badge-total-alertes")
  if (!badge) return
  badge.className = nb > 0 ? "badge-alerte" : "badge-ok"
  badge.textContent = nb > 0 ? `⚠ ${nb} alerte(s) stock` : "✓ Stock OK"
}

function voirProduit(prod) {
  $("detail-image").src = prod.image || `https://placehold.co/120x120/008060/FFFFFF?text=${prod.sku}`
  $("detail-image").alt = prod.nom
  $("detail-nom").textContent = prod.nom
  $("detail-sku").textContent = "SKU : " + prod.sku
  $("detail-id").textContent = prod.id
  $("detail-categorie").textContent = getNomCategorie(prod.categorieId)
  $("detail-prix").textContent = prod.prix + " DH"
  $("detail-stock").textContent = prod.stock
  $("detail-seuil").textContent = prod.seuilAlerte
  $("detail-statut").textContent = prod.statut
  $("detail-date").textContent = prod.dateAjout

  const etat = getEtatStock(prod.stock, prod.seuilAlerte)
  $("detail-badge-alerte").innerHTML =
    etat === "Rupture" ? '<span class="badge-rupture">⛔ Rupture de stock</span>'
    : etat === "Alerte" ? `<span class="badge-alerte">⚠ Stock faible (≤ ${prod.seuilAlerte})</span>`
    : '<span class="badge-ok">✓ Stock normal</span>'
  $("modal-details").classList.remove("hidden")
}
$("btn-fermer-details").addEventListener("click", () => $("modal-details").classList.add("hidden"))

function ouvrirFormulaire(prod) {
  const p = prod || {}
  remplirSelectCategories()
  $("modal-form-titre").textContent = prod ? "Modifier le produit" : "Ajouter un produit"
  $("prod-id").value = p.id || ""
  $("prod-nom").value = p.nom || ""
  $("prod-sku").value = p.sku || ""
  $("prod-categorie").value = p.categorieId || ""
  $("prod-prix").value = p.prix ?? ""
  $("prod-stock").value = p.stock ?? ""
  $("prod-seuil").value = p.seuilAlerte ?? 5
  $("prod-statut").value = p.statut || "Actif"
  $("prod-image").value = p.image || ""
  $("form-erreur").classList.add("hidden")
  $("modal-form").classList.remove("hidden")
}
$("btn-ajouter").addEventListener("click", () => ouvrirFormulaire(null))
$("btn-annuler-form").addEventListener("click", () => $("modal-form").classList.add("hidden"))

$("form-produit").addEventListener("submit", (event) => {
  event.preventDefault()
  const id = $("prod-id").value
  const nom = $("prod-nom").value.trim()
  const sku = $("prod-sku").value.trim().toUpperCase()
  const categorieId = Number($("prod-categorie").value)
  const prix = Number($("prod-prix").value)
  const stock = Number($("prod-stock").value)
  const seuilAlerte = Number($("prod-seuil").value)
  const statut = $("prod-statut").value
  const image = $("prod-image").value.trim() || `https://placehold.co/120x120/008060/FFFFFF?text=${sku}`
  const produits = voir(KEYS.PRODUITS)

  let erreur = ""
  if (!nom || !sku || !categorieId) erreur = "Le nom, le SKU et la catégorie sont obligatoires."
  else if (isNaN(prix) || prix <= 0) erreur = "Le prix doit être supérieur à 0."
  else if ($("prod-stock").value.trim() === "" || isNaN(stock) || stock < 0 || !Number.isInteger(stock)) erreur = "Le stock doit être un entier ≥ 0."
  else if ($("prod-seuil").value.trim() === "" || isNaN(seuilAlerte) || seuilAlerte < 0 || !Number.isInteger(seuilAlerte)) erreur = "Le seuil d'alerte doit être un entier ≥ 0."
  else if (produits.some((p) => p.sku.toUpperCase() === sku && String(p.id) !== String(id))) erreur = "Ce SKU existe déjà."

  if (erreur) {
    $("form-erreur").textContent = erreur
    $("form-erreur").classList.remove("hidden")
    return
  }

  const champs = { nom, sku, prix, stock, seuilAlerte, categorieId, statut, image }
  if (id) {
    modifier(KEYS.PRODUITS, Number(id), champs)
  } else {
    const nouveauId = produits.reduce((max, p) => Math.max(max, Number(p.id)), 0) + 1
    ajouter(KEYS.PRODUITS, { id: nouveauId, ...champs, dateAjout: new Date().toISOString().slice(0, 10) })
  }
  $("modal-form").classList.add("hidden")
  table.refresh()
  mettreAJourAlertes()
})

function ouvrirSupprimer(prod) {
  if (!estAdmin()) return
  idASupprimer = prod.id
  $("supprimer-message").textContent = `Voulez-vous vraiment supprimer "${prod.nom}" (${prod.sku}) ?`
  $("modal-supprimer").classList.remove("hidden")
}
$("btn-annuler-supprimer").addEventListener("click", () => { idASupprimer = null; $("modal-supprimer").classList.add("hidden") })
$("btn-confirmer-supprimer").addEventListener("click", () => {
  if (!estAdmin() || !idASupprimer) return
  supprimer(KEYS.PRODUITS, idASupprimer)
  idASupprimer = null
  $("modal-supprimer").classList.add("hidden")
  table.refresh()
  mettreAJourAlertes()
})

;[KEYS.CATEGORIES, KEYS.PRODUITS].forEach((k) => { if (localStorage.getItem(k) === "[]") localStorage.removeItem(k) })
demarrer("../data").then(() => {
  remplirSelectCategories()
  table = Table.init({
    data: chargerProduitsTableau,
    columns: [
      { key: "id", label: "ID" },
      { key: "sku", label: "SKU" },
      { key: "nom", label: "Produit" },
      { key: "categorieNom", label: "Catégorie" },
      { key: "prix", label: "Prix", format: (p) => p.prix + " DH" },
      { key: "stock", label: "Stock" },
      { key: "seuilAlerte", label: "Seuil" },
      { key: "etatStock", label: "État stock", badge: true }
    ],
    filters: ["categorieNom", "etatStock"],
    csvFilename: "produits.csv",
    onView: voirProduit,
    onEdit: ouvrirFormulaire,
    onDelete: estAdmin() ? ouvrirSupprimer : null
  })
  mettreAJourAlertes()
})
