const auth_keys =
{
  UTILISATEURS : "app_utilisateurs",
  SESSION : "app_session"
}

const comptes_par_defaut=[
{
  id : 1,
  nom :"Administrateur",
  email : "admin@app.com",
  motDePasse : "admin123",
  role:"Admin",
  statut: "actif"
},
{
  id : 2,
  nom :"Utilisateur Standard",
  email : "user@app.com",
  motDePasse : "user123",
  role:"User",
  statut: "actif"
}]

function getsession()
{
  const data = localStorage.getItem(auth_keys.SESSION)
  if(!data)
  {
    return null
  }
  return JSON.parse(data)
}
function estConnecte()
{
  if(getsession())
  {
    return true
  }
  return false
}

function estAdmin()
{
  const session =getsession()
  if(!session)
  {
    return false
  }
  if(session.role.toLowerCase()=== "admin")
  {
    return true
  }
  return false
}
function chargerUtilisateurs()
{
  const data = localStorage.getItem(auth_keys.UTILISATEURS)
  if(!data)
  {
    localStorage.setItem(auth_keys.UTILISATEURS, JSON.stringify(comptes_par_defaut))
    return comptes_par_defaut
  }
  return JSON.parse(data)
}

function connecter(email,motDePasse)
{
  const emailclean = email.trim().toLowerCase()
  const mdpclean = motDePasse.trim()
  if(!emailclean || !mdpclean)
  {
    return {success : false, erreur:"Veuillez remplir tous les champs"}
  }
  const user = chargerUtilisateurs().find((u)=> u.email.toLowerCase() === emailclean && u.motDePasse=== mdpclean)
  if(user)
  {
    if(user.statut && user.statut.toLowerCase() !== "actif")
    {
      return { success: false, erreur: "Ce compte est inactif. Contactez un administrateur." }
    }
    const session =
    {
      id :user.id,
      nom :user.nom,
      email: user.email,
      role : user.role
    };
    localStorage.setItem(auth_keys.SESSION,JSON.stringify(session))
   return {success : true , session}
  }
  return { success: false, erreur: "Email ou mot de passe incorrect." }
}

function getloginpath()
{
  if (window.location.pathname.includes("/pages/")){
    return "../index.html"}
    return "index.html";
}

function deconnecter()
{
  localStorage.removeItem(auth_keys.SESSION)
  window.location.href = getloginpath();
}

function verifierSession()
{
  const session = getsession()
  if(!session)
  {
    window.location.href = getloginpath();
    return null
  }
  return session
}
const loginform = document.getElementById("login-form")
if(loginform)
{
  if(estConnecte())
  {
    window.location.href = "dashboard.html"
  }

  const toggleBtn = document.getElementById("toggle-password")
  if(toggleBtn)
  {
    toggleBtn.addEventListener("click", function()
    {
      const input = document.getElementById("motDePasse")
      if(input.type === "password")
      {
        input.type = "text"
      }
      else
      {
        input.type = "password"
      }
    })
  }

  const demoBtns = document.querySelectorAll("[data-demo-email]")
  demoBtns.forEach(function(btn)
  {
    btn.addEventListener("click", function()
    {
      document.getElementById("email").value = btn.dataset.demoEmail
      document.getElementById("motDePasse").value = btn.dataset.demoPassword
      document.getElementById("login-error").classList.add("hidden")
    })
  })

  loginform.addEventListener("submit", function(e)
  {
    e.preventDefault()
    const email = document.getElementById("email").value.trim()
    const password = document.getElementById("motDePasse").value.trim()
    const result = connecter(email, password)

    if(!result.success)
    {
      document.getElementById("login-error-text").textContent = result.erreur
      document.getElementById("login-error").classList.remove("hidden")
    }
    else
    {
      window.location.href = "dashboard.html"
    }
  })
}
else
{
  const session = verifierSession()
  if(session)
  {
    const userinfo = document.getElementById("user-info")
    if(userinfo)
    {
      userinfo.textContent = session.nom + " (" + session.role + ")"
    }
    const sidebarAvatar = document.getElementById("sidebar-avatar")
    if(sidebarAvatar && session.nom)
    {
      sidebarAvatar.textContent = session.nom.slice(0, 2).toUpperCase()
    }
    const sidebarRole = document.getElementById("sidebar-role")
    if(sidebarRole && session.role)
    {
      sidebarRole.textContent = session.role
    }
    const btnLogout = document.getElementById("btn-logout")
    if(btnLogout)
    {
      btnLogout.addEventListener("click", deconnecter)
    }

    const sidebarGlass = document.getElementById("sidebar-bankio")
    const btnMenuMobile = document.getElementById("btn-menu-mobile")
    const btnFermerSidebar = document.getElementById("btn-fermer-sidebar")
    if(sidebarGlass && btnMenuMobile)
    {
      btnMenuMobile.addEventListener("click", function(e) {
        e.stopPropagation()
        sidebarGlass.classList.toggle("ouverte")
      })
    }
    if(sidebarGlass && btnFermerSidebar)
    {
      btnFermerSidebar.addEventListener("click", function() {
        sidebarGlass.classList.remove("ouverte")
      })
    }
    if(sidebarGlass)
    {
      document.addEventListener("click", function(e) {
        if(!sidebarGlass.contains(e.target))
        {
          sidebarGlass.classList.remove("ouverte")
        }
      })
    }

    // Mode lecture seule pour le rôle User : masquer ajout/création et bloquer la soumission CRUD
    if(!estAdmin())
    {
      const btnAjouterPage = document.getElementById("btn-ajouter")
      if(btnAjouterPage)
      {
        btnAjouterPage.hidden = true
      }
      const panneauCommande = document.getElementById("f-commande")
      if(panneauCommande)
      {
        panneauCommande.hidden = true
      }
      const idsFormulairesCrud = [
        "form-categorie",
        "form-produit",
        "f-client",
        "f-commande",
        "form-facture",
        "form-utilisateur"
      ]
      for(let i = 0; i < idsFormulairesCrud.length; i++)
      {
        const formCrud = document.getElementById(idsFormulairesCrud[i])
        if(formCrud)
        {
          formCrud.addEventListener("submit", function(e) {
            e.preventDefault()
            e.stopImmediatePropagation()
            if(typeof Table !== "undefined" && typeof Table.afficherMessage === "function")
            {
              Table.afficherMessage("Action refusée", "Votre compte est en mode lecture seule (Admin requis).")
            }
          }, true)
        }
      }
    }
  }
}

if (typeof lucide !== "undefined") {
  lucide.createIcons()
}