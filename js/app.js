/* ==========================================
   SPORTPULSE AI — APP ORCHESTRATOR
   Aligné sur SPORTPULSE_ROUTER (window.SPORTPULSE_ROUTER)
========================================== */

(function () {
  'use strict';

  // -------------------- SHELL --------------------
  // Construit le squelette : sidebar + header + main (avec toutes les vues data-view)
  function renderShell() {
    const root = document.getElementById('app');
    if (!root) throw new Error('#app introuvable dans le DOM');

    const routes = window.SPORTPULSE_ROUTES || [];
    const views = routes
      .map(route => `<div data-view="${route.id}" ${route.id === 'dashboard' ? '' : 'hidden'}></div>`)
      .join('');

    root.innerHTML = `
      <div class="app-layout">
        <aside class="sidebar" id="sidebar"></aside>

        <header class="app-header">
          <button class="btn-icon mobile-only" id="open-menu" aria-label="Ouvrir le menu">
            <span>☰</span>
          </button>
          <h1 class="app-title" id="page-title">Dashboard</h1>
          <div class="header-actions">
            <span class="badge badge-success" id="app-status">En ligne</span>
          </div>
        </header>

        <main class="app-main" id="main-content">
          ${views}
        </main>

        <nav class="mobile-nav-main" id="mobile-nav"></nav>
      </div>
    `;
  }

  // -------------------- PAGES --------------------
  // Injecte le rendu HTML de chaque page dans sa vue data-view.
  // Chaque module est optionnel : si absent, on affiche un placeholder.
  function renderPages() {
    const pages = [
      { view: 'dashboard', module: window.SPORTPULSE_DASHBOARD, method: 'render' },
      { view: 'matches',   module: window.SPORTPULSE_MATCHES,   method: 'render' },
      { view: 'analysis',  module: window.SPORTPULSE_ANALYSIS_PAGE, method: 'render' },
      { view: 'odds',      module: window.SPORTPULSE_ODDS,      method: 'render' },
      { view: 'scanner',   module: window.SPORTPULSE_SCANNER,   method: 'render' },
      { view: 'players',   module: window.SPORTPULSE_PLAYERS,   method: 'render' },
      { view: 'performance', module: window.SPORTPULSE_PERFORMANCE, method: 'render' },
      { view: 'ai-lab',    module: window.SPORTPULSE_AI_LAB,    method: 'render' }
    ];

    for (const page of pages) {
      const el = document.querySelector(`[data-view="${page.view}"]`);
      if (!el) continue;

      if (page.module && typeof page.module[page.method] === 'function') {
        try {
          el.innerHTML = page.module[page.method]();
        } catch (err) {
          console.error(`[app] Échec du rendu de la page "${page.view}"`, err);
          el.innerHTML = `<div class="dashboard-empty"><strong>Erreur de rendu</strong><p>${err?.message || 'Erreur inconnue.'}</p></div>`;
        }
      } else {
        el.innerHTML = `
          <div class="dashboard-empty">
            <strong>Module « ${page.view} » en préparation</strong>
            <p>Cette section sera disponible dans une prochaine phase.</p>
          </div>
        `;
      }
    }
  }

  // -------------------- SIDEBAR --------------------
  function initSidebar() {
    const sidebar =
      window.SPORTPULSE_SIDEBAR ||
      window.SPORTPULSE?.sidebar ||
      null;

    if (!sidebar) {
      console.warn('[app] Sidebar introuvable — vérifie window.SPORTPULSE_SIDEBAR dans sidebar.js');
      return;
    }

    if (typeof sidebar.render === 'function') {
      try {
        sidebar.render();
      } catch (err) {
        console.error('[app] Sidebar.render a échoué', err);
      }
    }

    if (typeof sidebar.bindMobileMenu === 'function') {
      try {
        sidebar.bindMobileMenu();
      } catch (err) {
        console.error('[app] Sidebar.bindMobileMenu a échoué', err);
      }
    }
  }

  // -------------------- ROUTER --------------------
  function initRouter() {
    const router = window.SPORTPULSE_ROUTER;

    if (!router) {
      console.warn('[app] SPORTPULSE_ROUTER introuvable — vérifie que js/router.js est chargé AVANT js/app.js');
      return;
    }

    if (typeof router.init === 'function') {
      router.init(); // init() appelle déjà navigate(currentPage) en interne
    } else if (typeof router.navigate === 'function') {
      router.navigate(router.currentPage || 'dashboard');
    }
  }

  // -------------------- TITRE DE PAGE --------------------
  function updatePageTitle(pageId) {
    const titleEl = document.getElementById('page-title');
    if (!titleEl) return;

    const routes = window.SPORTPULSE_ROUTES || [];
    const route = routes.find(r => r.id === pageId);
    titleEl.textContent = route?.label || 'SPORTPULSE AI';
  }

  // -------------------- ÉVÉNEMENTS DE NAVIGATION --------------------
  function bindNavigationEvents() {
    document.addEventListener('sportpulse:navigate', (event) => {
      const page = event.detail?.page;
      if (!page) return;

      updatePageTitle(page);

      // Scroll en haut à chaque changement de page
      const main = document.getElementById('main-content');
      if (main) main.scrollTop = 0;

      // Hook optionnel : si une page expose onEnter(), on l'appelle
      const pageModules = {
        dashboard: window.SPORTPULSE_DASHBOARD,
        matches: window.SPORTPULSE_MATCHES,
        analysis: window.SPORTPULSE_ANALYSIS_PAGE
      };
      const mod = pageModules[page];
      if (mod && typeof mod.onEnter === 'function') {
        try { mod.onEnter(); } catch (err) { console.error(`[app] onEnter("${page}") a échoué`, err); }
      }
    });
  }

  // -------------------- BOOTSTRAP --------------------
  function init() {
    renderShell();
    renderPages();
    initSidebar();
    initRouter(); // init() du router déclenche déjà sportpulse:navigate
    bindNavigationEvents();

    console.info('[SPORTPULSE] Application initialisée.');
  }

  // -------------------- POINT D'ENTRÉE PROTÉGÉ --------------------
  document.addEventListener('DOMContentLoaded', () => {
    try {
      init();
    } catch (err) {
      console.error('[SPORTPULSE] Échec de l\'initialisation :', err);

      const root = document.getElementById('app');
      if (root) {
        root.innerHTML = `
          <div style="padding:2rem;font-family:system-ui,sans-serif;color:#fca5a5;background:#0b1220;min-height:100vh;">
            <h1 style="margin:0 0 .5rem;">SPORTPULSE AI</h1>
            <p style="margin:0 0 1rem;color:#e5e7eb;">
              Une erreur est survenue au démarrage. Ouvre la console développeur pour plus de détails.
            </p>
            <pre style="font-size:12px;opacity:.7;white-space:pre-wrap;">${err?.message || err}</pre>
          </div>
        `;
      }
    }
  });
})();