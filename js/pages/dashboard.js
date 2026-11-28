/* ==========================================
   SPORTPULSE AI — DASHBOARD PAGE
   Phase 1 : carte Analyse 10 matchs
========================================== */

const Dashboard = {

  render() {
    const today = new Date().toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long"
    });

    return `
      <div class="dashboard">

        <section class="dashboard-welcome">
          <div>
            <span class="badge badge-accent">SPORTS INTELLIGENCE</span>
            <h1>Dashboard</h1>
            <p>Bienvenue dans votre centre d'analyse sportive.</p>
          </div>
          <div class="dashboard-date">${today}</div>
        </section>

        <section class="dashboard-stats">
          <article class="dashboard-stat">
            <span class="dashboard-stat-label">MATCHS DU JOUR</span>
            <strong class="dashboard-stat-value">—</strong>
            <span class="dashboard-stat-note">En attente des données</span>
          </article>

          <article class="dashboard-stat">
            <span class="dashboard-stat-label">ANALYSES RÉALISÉES</span>
            <strong class="dashboard-stat-value">0</strong>
            <span class="dashboard-stat-note">Aucune analyse enregistrée</span>
          </article>

          <article class="dashboard-stat">
            <span class="dashboard-stat-label">SIGNAUX DÉTECTÉS</span>
            <strong class="dashboard-stat-value">0</strong>
            <span class="dashboard-stat-note">Scanner non connecté</span>
          </article>

          <article class="dashboard-stat">
            <span class="dashboard-stat-label">PRÉCISION DU MODÈLE</span>
            <strong class="dashboard-stat-value">—</strong>
            <span class="dashboard-stat-note">Historique insuffisant</span>
          </article>
        </section>

        <section class="dashboard-grid">

          <div class="dashboard-panel">
            <div class="dashboard-panel-header">
              <div>
                <h2 class="dashboard-panel-title">Matchs à suivre</h2>
                <p class="dashboard-panel-subtitle">
                  Calendrier sportif du jour
                </p>
              </div>
              <span class="badge badge-neutral">LIVE & MATCHS</span>
            </div>

            <div class="dashboard-matches-actions">
              <button
                class="btn btn-primary"
                type="button"
                onclick="window.SPORTPULSE_MATCHES.loadToday()"
              >
                ⚽ Charger les matchs du jour
              </button>
            </div>

            <div id="dashboard-matches" class="dashboard-empty">
              <strong>En attente de récupération</strong>
              <p>
                Appuyez sur le bouton pour récupérer
                les rencontres depuis notre source sportive.
              </p>
            </div>
          </div>

          <div class="dashboard-panel">
            <div class="dashboard-panel-header">
              <div>
                <h2 class="dashboard-panel-title">Moteur SPORTPULSE</h2>
                <p class="dashboard-panel-subtitle">
                  État des différents modules
                </p>
              </div>
            </div>

            <div class="dashboard-activity">

              <div class="dashboard-engine">
                <div class="dashboard-engine-icon">◈</div>
                <div class="dashboard-engine-info">
                  <strong>Interface utilisateur</strong>
                  <small>Initialisée</small>
                </div>
                <span class="badge badge-success">OK</span>
              </div>

              <div class="dashboard-engine">
                <div class="dashboard-engine-icon">⚽</div>
                <div class="dashboard-engine-info">
                  <strong>Football Engine</strong>
                  <small>Connexion API préparée</small>
                </div>
                <span class="badge badge-neutral">TEST</span>
              </div>

              <div class="dashboard-engine">
                <div class="dashboard-engine-icon">▤</div>
                <div class="dashboard-engine-info">
                  <strong>Odds Provider</strong>
                  <small>Source non connectée</small>
                </div>
                <span class="badge badge-neutral">OFF</span>
              </div>

              <div class="dashboard-engine">
                <div class="dashboard-engine-icon">✳</div>
                <div class="dashboard-engine-info">
                  <strong>AI Analysis</strong>
                  <small>En préparation</small>
                </div>
                <span class="badge badge-neutral">OFF</span>
              </div>

            </div>
          </div>

        </section>

        <!-- ✅ NOUVEAU Phase 1 — Analyse 10 matchs -->
        <section class="dashboard-panel">
          <div class="dashboard-panel-header">
            <div>
              <h2 class="dashboard-panel-title">Analyse 10 matchs</h2>
              <p class="dashboard-panel-subtitle">
                Forme des deux équipes sur les 10 derniers matchs terminés
              </p>
            </div>
            <span class="badge badge-accent">v1.1</span>
          </div>

          <div class="dashboard-analysis-actions">
            <button
              class="btn btn-secondary"
              type="button"
              onclick="window.SPORTPULSE_DASHBOARD.analyzeFirstMatch()"
            >
              📊 Analyser le premier match du jour
            </button>
          </div>

          <div id="dashboard-analysis" class="dashboard-empty">
            <strong>Aucune analyse lancée</strong>
            <p>
              Cliquez sur le bouton pour analyser
              le premier match du jour.
            </p>
          </div>
        </section>

        <section class="dashboard-panel">
          <div class="dashboard-panel-header">
            <div>
              <h2 class="dashboard-panel-title">Activité récente</h2>
              <p class="dashboard-panel-subtitle">État du projet</p>
            </div>
          </div>

          <div class="dashboard-activity">
            <div class="dashboard-activity-item">
              <span class="dashboard-activity-dot"></span>
              <span>Interface SPORTPULSE AI initialisée.</span>
            </div>

            <div class="dashboard-activity-item">
              <span class="dashboard-activity-dot"></span>
              <span>Navigation et modules principaux créés.</span>
            </div>

            <div class="dashboard-activity-item">
              <span class="dashboard-activity-dot"></span>
              <span>Connexion aux données sportives préparée.</span>
            </div>
          </div>
        </section>

        <p class="dashboard-disclaimer">
          SPORTPULSE AI est un outil d'analyse statistique.
          Les prédictions ne garantissent aucun résultat.
          Les données sportives et les cotes sont affichées
          uniquement après connexion de sources vérifiées.
        </p>

      </div>
    `;
  },

  // ✅ NOUVEAU Phase 1 — date locale YYYY-MM-DD
  getTodayISO() {
    const d = new Date();
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0")
    ].join("-");
  },

  // ✅ NOUVEAU Phase 1 — récupère les fixtures du jour
  // Réutilise le cache de matches.js si déjà chargé (1 seul fetch au total).
  async getTodayFixtures() {
    const cached = window.SPORTPULSE_MATCHES?.currentFixtures;
    if (Array.isArray(cached) && cached.length > 0) {
      return cached;
    }

    const data = await window.SPORTPULSE_DATA.getFixtures(this.getTodayISO());

    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.response)) return data.response;
    return [];
  },

  // ✅ NOUVEAU Phase 1 — analyse le premier match du jour
  async analyzeFirstMatch() {
    const container = document.getElementById("dashboard-analysis");
    if (!container) return;

    container.className = "";
    container.innerHTML = `<p class="dashboard-loading">⏳ Chargement des matchs…</p>`;

    try {
      const fixtures = await this.getTodayFixtures();

      if (!fixtures.length) {
        container.className = "dashboard-empty";
        container.innerHTML = `
          <strong>Aucun match disponible</strong>
          <p>La source sportive n'a renvoyé aucune rencontre pour aujourd'hui.</p>
        `;
        return;
      }

      const fixture = fixtures[0];
      const homeTeam = fixture.teams?.home;
      const awayTeam = fixture.teams?.away;
      const leagueId = fixture.league?.id;

      if (!homeTeam?.id || !awayTeam?.id) {
        container.className = "dashboard-empty";
        container.innerHTML = `
          <strong>Match incomplet</strong>
          <p>Les identifiants des équipes sont manquants.</p>
        `;
        return;
      }

      container.innerHTML = `
        <p class="dashboard-loading">
          ⏳ Analyse de <strong>${homeTeam.name}</strong> vs <strong>${awayTeam.name}</strong>…
        </p>
      `;

      // Récupération parallèle des formes
      const [homeForm, awayForm] = await Promise.all([
        window.SPORTPULSE_DATA.getTeamForm(homeTeam.id, homeTeam.name, leagueId),
        window.SPORTPULSE_DATA.getTeamForm(awayTeam.id, awayTeam.name, leagueId)
      ]);

      const analysis = window.SPORTPULSE_ANALYSIS.analyzeMatch(
        homeForm,
        awayForm,
        homeTeam.id,
        awayTeam.id
      );

      if (!analysis.hasData) {
        container.className = "dashboard-empty";
        container.innerHTML = `
          <strong>Historique insuffisant</strong>
          <p>
            Les 10 derniers matchs de ces équipes
            ne sont pas disponibles via la source actuelle.
          </p>
        `;
        return;
      }

      container.innerHTML = this.renderAnalysisCard(analysis, homeTeam, awayTeam);

    } catch (err) {
      console.error("[Dashboard.analyzeFirstMatch]", err);
      container.className = "dashboard-empty";
      container.innerHTML = `
        <strong>Erreur d'analyse</strong>
        <p>${err?.message || "Une erreur est survenue."}</p>
      `;
    }
  },

  // ✅ NOUVEAU Phase 1 — rendu de la carte analyse
  renderAnalysisCard(analysis, homeTeam, awayTeam) {
    const totalMatches = analysis.home.matches + analysis.away.matches;
    const confidence =
      analysis.confidence !== null
        ? analysis.confidence + "%"
        : "—";

    return `
      <article class="analysis-card">
        <header class="analysis-header">
          <span>${homeTeam.name} <small>(domicile)</small></span>
          <span class="analysis-vs">vs</span>
          <span>${awayTeam.name} <small>(extérieur)</small></span>
        </header>

        <div class="analysis-grid">
          ${this.renderTeamBlock(analysis.home, analysis.homeForm, "Forme globale")}
          ${this.renderTeamBlock(analysis.away, analysis.awayForm, "Forme globale")}
        </div>

        <footer class="analysis-footer">
          <span>Échantillon : ${totalMatches} match(s)</span>
          <span>Confiance : <strong>${confidence}</strong></span>
        </footer>
      </article>
    `;
  },

  // ✅ NOUVEAU Phase 1 — bloc stats d'une équipe
  renderTeamBlock(stats, form, label) {
    return `
      <div class="analysis-side">
        <h4>${label} <small>(${stats.matches} matchs)</small></h4>
        <p class="analysis-form">Forme (5 derniers) : <strong>${form || "—"}</strong></p>
        <ul>
          <li>V / N / D : ${stats.wins} / ${stats.draws} / ${stats.losses}</li>
          <li>Buts pour : ${stats.goalsFor} (${this.fmt(stats.averageGoalsFor, "/m")})</li>
          <li>Buts contre : ${stats.goalsAgainst} (${this.fmt(stats.averageGoalsAgainst, "/m")})</li>
          <li>Clean sheets : ${stats.cleanSheets} (${this.fmt(stats.cleanSheetRate, "%")})</li>
          <li>Over 2.5 : ${this.fmt(stats.over25Rate, "%")}</li>
          <li>BTTS : ${this.fmt(stats.bothScoredRate, "%")}</li>
        </ul>
      </div>
    `;
  },

  // ✅ NOUVEAU Phase 1 — formatage "—" pour null
  fmt(value, suffix = "") {
    if (value === null || value === undefined) return "—";
    return `${value}${suffix}`;
  }

};

window.SPORTPULSE_DASHBOARD = Dashboard;