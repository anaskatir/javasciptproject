# Back-Office Management — ERP & Admin Dashboard

<p>
  <img src="https://img.shields.io/badge/JavaScript-ES6+-f7df1e?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Flowbite-2.5.2-1C64F2?style=flat-square" alt="Flowbite" />
</p>

A client-side **Back-Office ERP & Administration Web Application** built with modular **Vanilla JavaScript**, **Tailwind CSS**, and **Flowbite**. Designed to manage core business operations — products, categories, clients, orders, invoicing, and user roles — with interactive analytics and zero backend dependencies.

---

## Key Features

- **Role-Based Authentication & Session Management** (`js/auth.js`, `js/storage.js`)
  - Login screen (`index.html`) with validation, password visibility toggle, and `localStorage` persistence.
  - Role-based access (`Admin` / `User`) protecting administrative workflows.
- **Complete Business CRUD Modules** (`pages/*.html`, `js/*.js`)
  - **Categories & Products** (`categories.html`, `produits.html`): catalog management with product visuals and category associations.
  - **Clients & Users** (`clients.html`, `utilisateurs.html`): customer directory and account role/status management.
  - **Orders & Invoices** (`commandes.html`, `factures.html`): order-linked invoicing (`commandeId`) with automatic **HT / TVA / TTC** calculation in **MAD** and detailed invoice inspection modals.
- **Executive Dashboard & Custom Visualizations** (`dashboard.html`, `js/charts.js`)
  - Emerald & dark-halo glassmorphic interface with collapsible glass sidebar (`sidebar-glass`).
  - Live KPI cards, custom interactive HTML5 **Canvas** charts, and a unified searchable/sortable dynamic data table engine (`js/table.js`).

---

## Demo Accounts

For quick testing on the login page (`index.html`):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@app.com` | `admin123` |
| **User** | `user@app.com` | `user123` |

---

## Project Structure

```text
javasciptproject/
├── index.html            # Login & quick-demo entry page
├── dashboard.html        # Executive KPI dashboard & Canvas analytics
├── assets/
│   └── images/           # Logo, favicon, and product imagery
├── css/
│   └── style.css         # Custom theme, glassmorphism & dark halo styles
├── data/                 # Seed JSON datasets (clients, orders, invoices, products, users)
├── js/
│   ├── auth.js           # Authentication & role guards
│   ├── charts.js         # Custom Canvas charts & dashboard metrics
│   ├── table.js          # Unified searchable/sortable data table engine
│   ├── storage.js        # localStorage persistence layer
│   ├── donnees.js        # Initial dataset hydration
│   ├── factures.js       # Invoice CRUD & HT/TVA/TTC math (MAD)
│   └── ...               # Module controllers (categories, clients, commandes, utilisateurs)
└── pages/                # Dedicated CRUD views (categories, clients, commandes, factures, produits, utilisateurs)
```

---

## Quick Start

Because the app fetches initial seed datasets from `data/*.json`, serve the folder through a local HTTP server (rather than opening via `file://`):

```bash
git clone https://github.com/anaskatir/javasciptproject.git
cd javasciptproject

# Using Python
python -m http.server 5500
# Or using VS Code Live Server on index.html
```

Then open `http://localhost:5500/index.html` in your browser and click either demo account to sign in.
