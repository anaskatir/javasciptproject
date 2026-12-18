let table = null

// Convertit un ancien emoji (localStorage) ou un nom d'icône en badge Lucide
function afficherIconeCategorie(valeur) {
  const correspondance = {
    "💻": "laptop",
    "🖥️": "monitor",
    "🖥": "pc-case",
    "⌨️": "keyboard",
    "⌨": "keyboard",
    "🖱️": "mouse",
    "🖱": "mouse",
    "💾": "hard-drive",
    "💽": "cpu",
    "🧩": "puzzle",
    "🎮": "gamepad-2",
    "⚙️": "settings",
    "⚙": "settings",
    "📦": "package"
  }

  let nomIcone = "package"
  if (valeur) {
    const texte = String(valeur).trim()
    if (correspondance[texte]) {
      nomIcone = correspondance[texte]
    } else if (/^[a-z0-9-]+$/.test(texte)) {
      nomIcone = texte
    }
  }

  return '<i data-lucide="' + nomIcone + '" class="w-4 h-4 inline-block text-[#0F2922]"></i>'
}

function voirCategorie(cat) {
  document.getElementById("detail-icone").innerHTML = afficherIconeCategorie(cat.icone)
  if (typeof lucide !== "undefined") {
    lucide.createIcons()
  }
  document.getElementById("detail-nom").textContent = cat.nom
  document.getElementById("detail-description").textContent = cat.description
  document.getElementById("detail-statut").textContent = cat.statut
  document.getElementById("detail-date").textContent = cat.dateCreation
  document.getElementById("detail-id").textContent = cat.id

  const produitsLies = voir(KEYS.PRODUITS).filter(function (p) {
    return p.categorieId === cat.id
  })
  document.getElementById("detail-nb-produits").textContent = produitsLies.length
  document.getElementById("modal-details").classList.remove("hidden")
}

document.getElementById("btn-fermer-details").addEventListener("click", function () {
  document.getElementById("modal-details").classList.add("hidden")
})

function ouvrirAjouter() {
  document.getElementById("modal-form-titre").textContent = "Ajouter une catégorie"
  document.getElementById("cat-id").value = ""
  document.getElementById("cat-nom").value = ""
  document.getElementById("cat-description").value = ""
  document.getElementById("cat-statut").value = "Actif"
  document.getElementById("cat-icone").value = "package"
  document.getElementById("form-erreur").classList.add("hidden")
  document.getElementById("modal-form").classList.remove("hidden")
}

document.getElementById("btn-ajouter").addEventListener("click", ouvrirAjouter)
document.getElementById("btn-annuler-form").addEventListener("click", function () {
  document.getElementById("modal-form").classList.add("hidden")
})

function ouvrirModifier(cat) {
  document.getElementById("modal-form-titre").textContent = "Modifier la catégorie"
  document.getElementById("cat-id").value = cat.id
  document.getElementById("cat-nom").value = cat.nom
  document.getElementById("cat-description").value = cat.description
  document.getElementById("cat-statut").value = cat.statut
  document.getElementById("cat-icone").value = cat.icone
  document.getElementById("form-erreur").classList.add("hidden")
  document.getElementById("modal-form").classList.remove("hidden")
}

document.getElementById("form-categorie").addEventListener("submit", function (event) {
  event.preventDefault()

  const id = document.getElementById("cat-id").value
  const nom = document.getElementById("cat-nom").value.trim()
  const description = document.getElementById("cat-description").value.trim()
  const statut = document.getElementById("cat-statut").value
  const icone = document.getElementById("cat-icone").value.trim() || "package"

  if (!nom || !description) {
    document.getElementById("form-erreur").textContent = "Le nom et la description sont obligatoires."
    document.getElementById("form-erreur").classList.remove("hidden")
    return
  }

  if (id) {
    modifier(KEYS.CATEGORIES, Number(id), { nom, description, statut, icone })
  } else {
    const liste = voir(KEYS.CATEGORIES)
    let maxId = 0
    for (let i = 0; i < liste.length; i++) {
      if (liste[i].id > maxId) {
        maxId = liste[i].id
      }
    }
    const nouveauId = maxId + 1
    const dateCreation = new Date().toISOString().slice(0, 10)
    ajouter(KEYS.CATEGORIES, {
      id: nouveauId,
      nom: nom,
      description: description,
      icone: icone,
      statut: statut,
      dateCreation: dateCreation
    })
  }

  document.getElementById("modal-form").classList.add("hidden")
  table.refresh()
})
let idASupprimer = null

function ouvrirSupprimer(cat) {
  if (!estAdmin()) {
    return
  }

  idASupprimer = cat.id
  document.getElementById("supprimer-message").textContent =
    'Voulez-vous vraiment supprimer la catégorie "' + cat.nom + '" ?'

  const nombreProduits = voir(KEYS.PRODUITS).filter(function (p) {
    return p.categorieId === cat.id
  }).length

  if (nombreProduits > 0) {
    document.getElementById("supprimer-erreur").textContent =
      "Impossible de supprimer : cette catégorie contient " + nombreProduits + " produit(s)."
    document.getElementById("supprimer-erreur").classList.remove("hidden")
    document.getElementById("btn-confirmer-supprimer").classList.add("hidden")
  } else {
    document.getElementById("supprimer-erreur").classList.add("hidden")
    document.getElementById("btn-confirmer-supprimer").classList.remove("hidden")
  }

  document.getElementById("modal-supprimer").classList.remove("hidden")
}

document.getElementById("btn-annuler-supprimer").addEventListener("click", function () {
  idASupprimer = null
  document.getElementById("modal-supprimer").classList.add("hidden")
})

document.getElementById("btn-confirmer-supprimer").addEventListener("click", function () {
  if (!estAdmin() || !idASupprimer) {
    return
  }
  supprimer(KEYS.CATEGORIES, idASupprimer)
  idASupprimer = null
  document.getElementById("modal-supprimer").classList.add("hidden")
  table.refresh()
})
if (!localStorage.getItem(KEYS.CATEGORIES) || localStorage.getItem(KEYS.CATEGORIES) === "[]") {
  localStorage.removeItem(KEYS.CATEGORIES)
}
if (!localStorage.getItem(KEYS.PRODUITS) || localStorage.getItem(KEYS.PRODUITS) === "[]") {
  localStorage.removeItem(KEYS.PRODUITS)
}

demarrer("../data").then(function () {
  table = Table.init({
    data: function () {
      return voir(KEYS.CATEGORIES)
    },
    columns: [
      { key: "id", label: "ID" },
      {
        key: "icone",
        label: "Icône",
        html: true,
        format: function (cat) {
          return afficherIconeCategorie(cat.icone)
        }
      },
      { key: "nom", label: "Nom" },
      { key: "description", label: "Description" },
      { key: "statut", label: "Statut" },
      { key: "dateCreation", label: "Date création" }
    ],
    filters: ["statut", "icone"],
    csvFilename: "categories.csv",
    onView: voirCategorie,
    onEdit: ouvrirModifier,
    onDelete: estAdmin() ? ouvrirSupprimer : null
  })
})
