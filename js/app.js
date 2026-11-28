/**
 * SPORTPULSE AI — Orchestrateur principal
 * - Construit le shell (sidebar + header + main)
 * - Initialise le routeur
 * - Gère les événements de navigation
 * - Point d'entrée de l'application
 */
(function () {
  'use strict';

  // -------------------- SHELL --------------------
  function renderShell() {
    const root = document.getElementById('app');
    if (!root) throw new Error('#app introuvable dans le DOM');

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

        <main class="app-main" id="main-content"></main>

        <nav class="mobile-nav-main" id="mobile-nav"></nav>
      </div>
    `;
  }

  // -------------------- SIDEBAR --------------------
  function initSidebar() {
    if (!window.SPORTPULSE || !SPORTPULSE.sidebar) {
      console.warn('[app] sidebar non disponible');
      return;
    }
    SPORTPULSE.sidebar.render();
    SPORTPULSE.sidebar.bindMobileMenu?.();
  }

  // -------------------- ROUTER --------------------
  function initRouter() {
    if (!window.SPORTPULSE || !SPORTPULSE.router) {
      throw new Error('Router non chargé');
    }
    SPORTPULSE.router.init();
    SPORTPULSE.router.navigate(SPORTPULSE.router.getCurrentRoute?.() || 'dashboard');
  }

  // -------------------- ÉVÉNEMENTS DE NAVIGATION --------------------
  function bindNavigationEvents() {
    document.addEventListener('sportpulse:navigate', (event) => {
      const route = event.detail?.route || 'dashboard';

      // Met à jour le titre de la page
      const titleEl = document.getElementById('page-title');
      if (titleEl) {
        const labels = {
          dashboard: 'Dashboard',
          matches: 'Matchs',
          odds: 'Odds Center',
          scanner: 'Scanner',
          players: 'Players Lab',
          ai: 'AI Lab',
        };
        titleEl.textContent = labels[route] || 'SPORTPULSE AI';
      }

      // Scroll en haut à chaque changement de page
      const main = document.getElementById('main-content');
      if (main) main.scrollTop = 0;
    });
  }

  // -------------------- BOOTSTRAP --------------------
  function init() {
    renderShell();
    initSidebar();
    initRouter();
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