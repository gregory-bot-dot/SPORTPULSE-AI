
/* ==========================================
   SPORTPULSE AI — APP ORCHESTRATOR
   Version corrigée : navigation + affichage
========================================== */

(function () {
  "use strict";

  // ==========================================
  // STRUCTURE PRINCIPALE
  // ==========================================

  function renderShell() {
    const root = document.getElementById("app");

    if (!root) {
      throw new Error("Conteneur #app introuvable.");
    }

    const routes = window.SPORTPULSE_ROUTES || [];

    const views = routes.map(route => `
      <section
        class="page-section"
        data-view="${route.id}"
        ${route.id === "dashboard" ? "" : "hidden"}
      ></section>
    `).join("");

    root.innerHTML = `
      <div class="app-layout">

        <div id="app-sidebar"></div>

        <div class="main-area">

          <header class="main-header">
            <div>
              <span class="header-label">SPORTPULSE AI</span>
              <h1 class="app-title" id="page-title">Dashboard</h1>
            </div>

            <div class="header-actions">
              <div class="engine-status">
                <span class="status-dot"></span>
                <span id="app-status">Système initialisé</span>
              </div>
            </div>
          </header>

          <main class="main-content" id="main-content">
            ${views}
          </main>

        </div>

        <div id="app-bottom-nav"></div>

      </div>
    `;
  }

  // ==========================================
  // AFFICHAGE DES PAGES
  // ==========================================

  function renderPages() {
    const pages = [
      {
        view: "dashboard",
        module: window.SPORTPULSE_DASHBOARD
      },
      {
        view: "matches",
        module: window.SPORTPULSE_MATCHES
      },
      {
        view: "analysis",
        module: window.SPORTPULSE_ANALYSIS_PAGE
      },
      {
        view: "odds",
        module: window.SPORTPULSE_ODDS
      },
      {
        view: "scanner",
        module: window.SPORTPULSE_SCANNER
      },
      {
        view: "players",
        module: window.SPORTPULSE_PLAYERS
      },
      {
        view: "performance",
        module: window.SPORTPULSE_PERFORMANCE
      },
      {
        view: "ai-lab",
        module: window.SPORTPULSE_AI_LAB
      }
    ];

    pages.forEach(page => {
      const element = document.querySelector(
        `[data-view="${page.view}"]`
      );

      if (!element) return;

      if (
        page.module &&
        typeof page.module.render === "function"
      ) {
        try {
          element.innerHTML = page.module.render();
        } catch (error) {
          console.error(
            `[SPORTPULSE] Erreur de rendu : ${page.view}`,
            error
          );

          element.innerHTML = `
            <div class="dashboard-empty">
              <strong>Erreur d'affichage</strong>
              <p>${error.message || "Erreur inconnue."}</p>
            </div>
          `;
        }
      } else {
        element.innerHTML = `
          <div class="dashboard-empty">
            <strong>Module en préparation</strong>
            <p>
              Cette section sera disponible
              dans une prochaine version.
            </p>
          </div>
        `;
      }
    });
  }

  // ==========================================
  // NAVIGATION LATÉRALE ET MOBILE
  // ==========================================

  function initSidebar() {
    const sidebar = window.SPORTPULSE_SIDEBAR;

    if (!sidebar) {
      console.error(
        "[SPORTPULSE] Module sidebar introuvable."
      );
      return;
    }

    if (typeof sidebar.init === "function") {
      sidebar.init();
    } else {
      console.error(
        "[SPORTPULSE] La méthode sidebar.init() est absente."
      );
    }
  }

  // ==========================================
  // TITRE DE PAGE
  // ==========================================

  function updatePageTitle(pageId) {
    const title = document.getElementById("page-title");

    if (!title) return;

    const routes = window.SPORTPULSE_ROUTES || [];

    const route = routes.find(item => item.id === pageId);

    title.textContent = route
      ? route.label
      : "SPORTPULSE AI";
  }

  // ==========================================
  // MODULES DES PAGES
  // ==========================================

  function getPageModule(pageId) {
    const modules = {
      dashboard: window.SPORTPULSE_DASHBOARD,
      matches: window.SPORTPULSE_MATCHES,
      analysis: window.SPORTPULSE_ANALYSIS_PAGE,
      odds: window.SPORTPULSE_ODDS,
      scanner: window.SPORTPULSE_SCANNER,
      players: window.SPORTPULSE_PLAYERS,
      performance: window.SPORTPULSE_PERFORMANCE,
      "ai-lab": window.SPORTPULSE_AI_LAB
    };

    return modules[pageId] || null;
  }

  // ==========================================
  // ÉVÉNEMENTS DE NAVIGATION
  // ==========================================

  function bindNavigationEvents() {

    // Le routeur utilise window.dispatchEvent().
    // On écoute donc également sur window.

    window.addEventListener(
      "sportpulse:navigate",
      event => {
        const page = event.detail?.page;

        if (!page) return;

        updatePageTitle(page);

        const main = document.getElementById("main-content");

        if (main) {
          main.scrollTop = 0;
        }

        const module = getPageModule(page);

        if (
          module &&
          typeof module.onEnter === "function"
        ) {
          try {
            module.onEnter();
          } catch (error) {
            console.error(
              `[SPORTPULSE] Erreur onEnter(${page})`,
              error
            );
          }
        }

        console.info(
          `[SPORTPULSE] Page affichée : ${page}`
        );
      }
    );
  }

  // ==========================================
  // ROUTEUR
  // ==========================================

  function initRouter() {
    const router = window.SPORTPULSE_ROUTER;

    if (!router) {
      console.error(
        "[SPORTPULSE] Routeur introuvable."
      );
      return;
    }

    if (typeof router.init === "function") {
      router.init();
    } else if (typeof router.navigate === "function") {
      router.navigate("dashboard");
    }
  }

  // ==========================================
  // INITIALISATION
  // ==========================================

  function init() {
    console.info(
      "[SPORTPULSE] Démarrage de l'application..."
    );

    // 1. Construire la structure
    renderShell();

    // 2. Afficher les pages
    renderPages();

    // 3. Monter la navigation
    initSidebar();

    // 4. Écouter les changements de page
    // AVANT le démarrage du routeur
    bindNavigationEvents();

    // 5. Démarrer le routeur
    initRouter();

    console.info(
      "[SPORTPULSE] Application initialisée."
    );
  }

  // ==========================================
  // DÉMARRAGE SÉCURISÉ
  // ==========================================

  function startApplication() {
    try {
      init();
    } catch (error) {
      console.error(
        "[SPORTPULSE] Erreur au démarrage :",
        error
      );

      const root = document.getElementById("app");

      if (root) {
        root.innerHTML = `
          <div style="
            padding:25px;
            color:#fca5a5;
            background:#0b1220;
            min-height:100vh;
            font-family:system-ui;
          ">
            <h1>SPORTPULSE AI</h1>

            <p>
              Une erreur est survenue pendant
              l'initialisation de l'application.
            </p>

            <pre style="
              white-space:pre-wrap;
              font-size:12px;
              color:#fff;
            ">${error.message || error}</pre>
          </div>
        `;
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      startApplication,
      { once: true }
    );
  } else {
    startApplication();
  }

})();
