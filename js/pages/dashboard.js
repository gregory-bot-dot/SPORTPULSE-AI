
/* ==========================================
   SPORTPULSE AI — DASHBOARD
   Analyse 10 matchs + prédictions Poisson
   API-Football + API Ninjas
   Version 1.6 — Dashboard dynamique
========================================== */

const Dashboard = {
  statsStorageKey: "sportpulse-dashboard-stats-v1",
  statsListenersInitialized: false,

  // ==========================================
  // RENDU DU DASHBOARD
  // ==========================================

  render() {
    this.initStatsListeners();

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

        <!-- ANALYSE & PREDICTIONS -->

        <section class="dashboard-panel">
          <div class="dashboard-panel-header">
            <div>
              <h2 class="dashboard-panel-title">Analyse & prédictions</h2>
              <p class="dashboard-panel-subtitle">
                Statistiques des 10 derniers matchs et modèle Poisson
              </p>
            </div>
            <span class="badge badge-accent">v1.6</span>
          </div>

          <div class="dashboard-analysis-actions">
            <button
              id="dashboard-analyze-button"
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
              Chargez les matchs du jour, puis lancez une analyse
              pour afficher les statistiques et les estimations du modèle.
            </p>
          </div>
        </section>

        <!-- STATISTIQUES DYNAMIQUES -->

        <section class="dashboard-stats">

          <article class="dashboard-stat">
            <span class="dashboard-stat-label">MATCHS CHARGÉS</span>
            <strong id="dash-stat-matches" class="dashboard-stat-value">0</strong>
            <span
              id="dash-stat-matches-note"
              class="dashboard-stat-note"
            >
              En attente de chargement
            </span>
          </article>

          <article class="dashboard-stat">
            <span class="dashboard-stat-label">ANALYSES RÉALISÉES</span>
            <strong id="dash-stat-analyses" class="dashboard-stat-value">0</strong>
            <span class="dashboard-stat-note">
              Analyses réussies enregistrées
            </span>
          </article>

          <article class="dashboard-stat">
            <span class="dashboard-stat-label">SIGNAUX DÉTECTÉS</span>
            <strong id="dash-stat-signals" class="dashboard-stat-value">0</strong>
            <span class="dashboard-stat-note">
              Signaux statistiques cumulés
            </span>
          </article>

          <article class="dashboard-stat">
            <span class="dashboard-stat-label">PRÉCISION DU MODÈLE</span>
            <strong id="dash-stat-accuracy" class="dashboard-stat-value">—</strong>
            <span class="dashboard-stat-note">
              En attente des résultats vérifiés
            </span>
          </article>

        </section>

        <!-- MATCHS -->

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
                Appuyez sur le bouton pour récupérer les rencontres
                depuis notre source sportive.
              </p>
            </div>
          </div>

          <!-- ÉTAT DU MOTEUR -->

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

        <!-- ACTIVITÉ -->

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
              <span>Moteur statistique et prédictif connecté.</span>
            </div>
          </div>
        </section>

        <p class="dashboard-disclaimer">
          SPORTPULSE AI est un outil d'analyse statistique.
          Les estimations ne garantissent aucun résultat et ne
          constituent pas un conseil de pari.
        </p>

      </div>
    `;
  },

  // ==========================================
  // DATE
  // ==========================================

  getTodayISO() {
    const d = new Date();

    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0")
    ].join("-");
  },

  // ==========================================
  // HISTORIQUE LOCAL DES STATISTIQUES
  // ==========================================

  getStats() {
    const defaults = {
      analyses: [],
      signals: 0
    };

    try {
      const raw = localStorage.getItem(this.statsStorageKey);

      if (!raw) return defaults;

      const parsed = JSON.parse(raw);

      return {
        analyses: Array.isArray(parsed.analyses)
          ? parsed.analyses
          : [],
        signals: Number(parsed.signals) || 0
      };

    } catch (error) {
      console.warn("Dashboard : lecture statistiques impossible.", error);
      return defaults;
    }
  },

  saveStats(stats) {
    try {
      localStorage.setItem(
        this.statsStorageKey,
        JSON.stringify(stats)
      );
    } catch (error) {
      console.warn("Dashboard : sauvegarde locale indisponible.", error);
    }
  },

  getStatsStorageInfo() {
    return this.getStats();
  },

  // ==========================================
  // MISE À JOUR DES INDICATEURS
  // ==========================================

  updateStats(fixtures = null) {
    const matches = Array.isArray(fixtures)
      ? fixtures
      : window.SPORTPULSE_MATCHES?.currentFixtures || [];

    const stats = this.getStats();

    const matchElement = document.getElementById("dash-stat-matches");
    const analysesElement = document.getElementById("dash-stat-analyses");
    const signalsElement = document.getElementById("dash-stat-signals");
    const noteElement = document.getElementById("dash-stat-matches-note");

    if (matchElement) {
      matchElement.textContent = matches.length;
    }

    if (analysesElement) {
      analysesElement.textContent = stats.analyses.length;
    }

    if (signalsElement) {
      signalsElement.textContent = stats.signals;
    }

    if (noteElement) {
      noteElement.textContent = matches.length
        ? "Matchs récupérés avec succès"
        : "En attente de chargement";
    }

    // Pas de taux de réussite tant que les résultats
    // réels n'ont pas été confrontés aux prédictions.
    const accuracyElement = document.getElementById("dash-stat-accuracy");

    if (accuracyElement) {
      accuracyElement.textContent = "—";
    }
  },

  // ==========================================
  // ÉCOUTE DES ÉVÉNEMENTS
  // ==========================================

  initStatsListeners() {
    if (this.statsListenersInitialized) return;

    window.addEventListener("sportpulse:fixtures-loaded", event => {
      this.updateStats(event.detail?.fixtures);
    });

    this.statsListenersInitialized = true;
  },

  onEnter() {
    this.initStatsListeners();
    this.updateStats();
  },

  // ==========================================
  // ENREGISTREMENT D'UNE ANALYSE
  // ==========================================

  recordAnalysis(fixture, prediction) {
    const stats = this.getStats();

    const home = fixture?.teams?.home?.name || "Domicile";
    const away = fixture?.teams?.away?.name || "Extérieur";

    const fixtureId = String(
      fixture?.fixture?.id ||
      fixture?.id ||
      `${home}-${away}-${fixture?.fixture?.date || ""}`
    );

    // Éviter les doublons : un match ne compte qu'une fois.
    const exists = stats.analyses.some(item => item.id === fixtureId);

    if (exists) return;

    let signals = 0;

    if (prediction?.available) {
      const probabilities = prediction.probabilities || {};

      // Signal résultat : probabilité >= 55 %.
      const resultProbabilities = [
        probabilities.homeWin,
        probabilities.draw,
        probabilities.awayWin
      ].filter(value =>
        value !== null &&
        value !== undefined &&
        Number.isFinite(Number(value))
      );

      if (
        resultProbabilities.length &&
        Math.max(...resultProbabilities.map(Number)) >= 55
      ) {
        signals++;
      }

      // Signal Over 2.5 : >= 65 %.
      if (Number(probabilities.over25) >= 65) {
        signals++;
      }

      // Signal BTTS : >= 65 %.
      if (Number(probabilities.bothTeamsScore) >= 65) {
        signals++;
      }
    }

    stats.analyses.push({
      id: fixtureId,
      home,
      away,
      date: new Date().toISOString(),
      available: Boolean(prediction?.available),
      signals
    });

    stats.signals += signals;

    this.saveStats(stats);
    this.updateStats();
  },

  // ==========================================
  // MATCHS DU JOUR
  // ==========================================

  async getTodayFixtures() {
    const cached = window.SPORTPULSE_MATCHES?.currentFixtures;

    if (Array.isArray(cached) && cached.length) {
      return cached;
    }

    if (!window.SPORTPULSE_DATA) {
      throw new Error("Service de données sportives indisponible.");
    }

    const data = await window.SPORTPULSE_DATA.getFixtures(
      this.getTodayISO()
    );

    if (Array.isArray(data)) return data;

    return Array.isArray(data?.response)
      ? data.response
      : [];
  },

  // ==========================================
  // IDENTIFICATION DES COMPÉTITIONS
  // ==========================================

  getLeagueSlug(fixture) {
    const name = String(
      fixture?.league?.name ||
      fixture?.competition ||
      fixture?.league ||
      ""
    ).toLowerCase().trim();

    const id = String(fixture?.league?.id || "");

    const leagues = {
      "ligue 1": "ligue1",
      "ligue1": "ligue1",
      "french ligue 1": "ligue1",

      "ligue 2": "ligue2",
      "ligue2": "ligue2",

      "premier league": "epl",
      "english premier league": "epl",
      "epl": "epl",

      "la liga": "laliga",
      "laliga": "laliga",
      "spanish la liga": "laliga",

      "bundesliga": "bundesliga",
      "1. bundesliga": "bundesliga",
      "german bundesliga": "bundesliga",

      "serie a": "seriea",
      "seriea": "seriea",
      "italian serie a": "seriea",

      "champions league": "ucl",
      "uefa champions league": "ucl",
      "ucl": "ucl",

      "europa league": "uel",
      "uefa europa league": "uel",
      "uel": "uel"
    };

    const idMap = {
      "61": "ligue1",
      "62": "ligue2",
      "39": "epl",
      "140": "laliga",
      "78": "bundesliga",
      "135": "seriea",
      "2": "ucl",
      "3": "uel"
    };

    return leagues[name] || idMap[id] || null;
  },

  // ==========================================
  // DÉTECTION DU FOURNISSEUR
  // ==========================================

  getFixtureProvider(fixture) {
    const source = String(
      fixture?.source ||
      fixture?.provider ||
      fixture?.fixture?.source ||
      ""
    ).toLowerCase();

    const fixtureId = String(
      fixture?.fixture?.id ||
      fixture?.id ||
      ""
    ).toLowerCase();

    const homeId = fixture?.teams?.home?.id;
    const awayId = fixture?.teams?.away?.id;

    const hasTextIds =
      (homeId != null && !/^\d+$/.test(String(homeId))) ||
      (awayId != null && !/^\d+$/.test(String(awayId)));

    return source.includes("ninjas") ||
      fixtureId.startsWith("ninjas:") ||
      hasTextIds
      ? "api-ninjas"
      : "auto";
  },

  // ==========================================
  // IDENTIFIANT D'ÉQUIPE
  // ==========================================

  getTeamIdentifier(team) {
    if (!team) return null;

    if (
      team.id !== null &&
      team.id !== undefined &&
      String(team.id).trim()
    ) {
      return team.id;
    }

    return team.name || null;
  },

  // ==========================================
  // ANALYSE DU PREMIER MATCH
  // ==========================================

  async analyzeFirstMatch() {
    const container = document.getElementById("dashboard-analysis");
    const button = document.getElementById("dashboard-analyze-button");

    if (!container) return;

    if (button) {
      button.disabled = true;
      button.textContent = "⏳ Analyse en cours…";
    }

    container.className = "";
    container.innerHTML = `
      <p class="dashboard-loading">
        ⏳ Récupération des matchs du jour…
      </p>
    `;

    try {
      const fixtures = await this.getTodayFixtures();

      this.updateStats(fixtures);

      if (!fixtures.length) {
        this.showMessage(
          container,
          "Aucun match disponible",
          "Aucune rencontre n'a été récupérée. Chargez d'abord les matchs du jour."
        );
        return;
      }

      const fixture = fixtures.find(f =>
        f?.teams?.home?.name &&
        f?.teams?.away?.name &&
        this.getLeagueSlug(f)
      );

      if (!fixture) {
        this.showMessage(
          container,
          "Match non exploitable",
          "Aucun match avec deux équipes et une compétition reconnue n'a été trouvé."
        );
        return;
      }

      const homeTeam = fixture.teams.home;
      const awayTeam = fixture.teams.away;

      const leagueSlug = this.getLeagueSlug(fixture);

      const homeIdentifier = this.getTeamIdentifier(homeTeam);
      const awayIdentifier = this.getTeamIdentifier(awayTeam);

      const provider = this.getFixtureProvider(fixture);

      if (!homeIdentifier || !awayIdentifier) {
        this.showMessage(
          container,
          "Identifiants manquants",
          "Les noms des deux équipes ne sont pas disponibles."
        );
        return;
      }

      container.innerHTML = `
        <p class="dashboard-loading">
          ⏳ Récupération des historiques de
          <strong>${this.escapeHtml(homeTeam.name)}</strong> et
          <strong>${this.escapeHtml(awayTeam.name)}</strong>…
        </p>
        <p class="dashboard-analysis-source">
          Compétition : ${this.escapeHtml(leagueSlug)}
        </p>
        <p class="dashboard-analysis-source">
          Source : ${provider === "api-ninjas"
            ? "API Ninjas"
            : "Détection automatique"}
        </p>
      `;

      if (
        !window.SPORTPULSE_DATA?.getTeamForm ||
        !window.SPORTPULSE_ANALYSIS?.analyzeMatch
      ) {
        throw new Error(
          "Le moteur de données ou le moteur d'analyse n'est pas chargé."
        );
      }

      // Récupération des historiques des deux équipes.
      const [homeForm, awayForm] = await Promise.all([
        window.SPORTPULSE_DATA.getTeamForm(
          homeIdentifier,
          homeTeam.name,
          leagueSlug,
          provider
        ),

        window.SPORTPULSE_DATA.getTeamForm(
          awayIdentifier,
          awayTeam.name,
          leagueSlug,
          provider
        )
      ]);

      if (!Array.isArray(homeForm) || !Array.isArray(awayForm)) {
        throw new Error(
          "Le service n'a pas retourné un historique de matchs exploitable."
        );
      }

      if (!homeForm.length || !awayForm.length) {
        this.showMessage(
          container,
          "Historique indisponible",
          "Aucun historique exploitable n'a été retourné pour l'une des deux équipes."
        );
        return;
      }

      const analysis = window.SPORTPULSE_ANALYSIS.analyzeMatch(
        homeForm,
        awayForm,
        homeIdentifier,
        awayIdentifier
      );

      if (!analysis?.home?.matches || !analysis?.away?.matches) {
        this.showMessage(
          container,
          "Historique insuffisant",
          "L'API n'a pas retourné suffisamment de matchs terminés pour les deux équipes. Réessayez ou choisissez une autre rencontre."
        );
        return;
      }

      let prediction = null;

      if (window.SPORTPULSE_PREDICTION?.predict) {
        prediction = window.SPORTPULSE_PREDICTION.predict(
          analysis.home,
          analysis.away
        );
      }

      // Enregistrer l'analyse et ses signaux localement.
      this.recordAnalysis(fixture, prediction);

      container.className = "";
      container.innerHTML = this.renderAnalysisCard(
        analysis,
        homeTeam,
        awayTeam,
        prediction
      );

    } catch (error) {
      console.error("[Dashboard.analyzeFirstMatch]", error);

      this.showMessage(
        container,
        "Erreur d'analyse",
        error?.message ||
        "Une erreur est survenue pendant l'analyse."
      );
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = "📊 Analyser le premier match du jour";
      }
    }
  },

  // ==========================================
  // CARTE DE L'ANALYSE
  // ==========================================

  renderAnalysisCard(analysis, homeTeam, awayTeam, prediction) {
    const total = analysis.home.matches + analysis.away.matches;

    const confidence = analysis.confidence != null
      ? `${analysis.confidence}%`
      : "—";

    return `
      <article class="analysis-card">

        <header class="analysis-header">
          <span>
            ${this.escapeHtml(homeTeam.name)}
            <small>(domicile)</small>
          </span>

          <span class="analysis-vs">vs</span>

          <span>
            ${this.escapeHtml(awayTeam.name)}
            <small>(extérieur)</small>
          </span>
        </header>

        <div class="analysis-grid">
          ${this.renderTeamBlock(
            analysis.home,
            analysis.homeForm,
            "Forme globale"
          )}

          ${this.renderTeamBlock(
            analysis.away,
            analysis.awayForm,
            "Forme globale"
          )}
        </div>

        <footer class="analysis-footer">
          <span>Échantillon : ${total} match(s)</span>
          <span>
            Indice statistique :
            <strong>${this.escapeHtml(confidence)}</strong>
          </span>
        </footer>

      </article>

      ${this.renderPrediction(prediction, homeTeam, awayTeam)}
    `;
  },

  // ==========================================
  // STATISTIQUES ÉQUIPE
  // ==========================================

  renderTeamBlock(stats, form, label) {
    return `
      <div class="analysis-side">
        <h4>
          ${this.escapeHtml(label)}
          <small>(${stats.matches} matchs)</small>
        </h4>

        <p class="analysis-form">
          Forme récente :
          <strong>${this.escapeHtml(form || "—")}</strong>
        </p>

        <ul>
          <li>
            V / N / D :
            ${stats.wins} / ${stats.draws} / ${stats.losses}
          </li>

          <li>
            Buts pour :
            ${stats.goalsFor}
            (${this.fmt(stats.averageGoalsFor, "/m")})
          </li>

          <li>
            Buts contre :
            ${stats.goalsAgainst}
            (${this.fmt(stats.averageGoalsAgainst, "/m")})
          </li>

          <li>
            Clean sheets :
            ${stats.cleanSheets}
            (${this.fmt(stats.cleanSheetRate, "%")})
          </li>

          <li>Over 2.5 : ${this.fmt(stats.over25Rate, "%")}</li>

          <li>BTTS : ${this.fmt(stats.bothScoredRate, "%")}</li>
        </ul>
      </div>
    `;
  },

  // ==========================================
  // PRÉDICTION POISSON
  // ==========================================

  renderPrediction(prediction, homeTeam, awayTeam) {
    if (!prediction) {
      return `
        <section class="dashboard-panel">
          <h3>Prédiction indisponible</h3>
          <p>Le moteur Poisson n'est pas chargé.</p>
        </section>
      `;
    }

    if (!prediction.available) {
      return `
        <section class="dashboard-panel">
          <h3>Prédiction indisponible</h3>
          <p>${this.escapeHtml(prediction.reason || "Données insuffisantes.")}</p>
        </section>
      `;
    }

    const p = prediction.probabilities || {};
    const xg = prediction.expectedGoals || {};
    const confidence = prediction.confidence || {};

    const scores = (prediction.mostLikelyScores || [])
      .map(item => `
        <div class="prediction-score">
          <strong>${this.escapeHtml(item.score)}</strong>
          <span>${this.fmt(item.probability, "%")}</span>
        </div>
      `)
      .join("");

    return `
      <section class="dashboard-panel prediction-panel">

        <div class="dashboard-panel-header">
          <div>
            <h3 class="dashboard-panel-title">
              Prédiction statistique — Poisson
            </h3>
            <p class="dashboard-panel-subtitle">
              ${this.escapeHtml(homeTeam.name)}
              contre
              ${this.escapeHtml(awayTeam.name)}
            </p>
          </div>

          <span class="badge badge-accent">
            MODÈLE ${this.escapeHtml(prediction.model || "Poisson")}
          </span>
        </div>

        <div class="prediction-xg">
          <div>
            <span>Buts attendus domicile</span>
            <strong>${this.fmt(xg.home)}</strong>
          </div>

          <div>
            <span>Buts attendus extérieur</span>
            <strong>${this.fmt(xg.away)}</strong>
          </div>
        </div>

        <h4>Probabilités du résultat</h4>

        <div class="prediction-grid">
          <div class="prediction-stat">
            <span>Victoire domicile</span>
            <strong>${this.fmt(p.homeWin, "%")}</strong>
          </div>

          <div class="prediction-stat">
            <span>Match nul</span>
            <strong>${this.fmt(p.draw, "%")}</strong>
          </div>

          <div class="prediction-stat">
            <span>Victoire extérieur</span>
            <strong>${this.fmt(p.awayWin, "%")}</strong>
          </div>
        </div>

        <h4>Marchés statistiques</h4>

        <div class="prediction-grid">
          <div class="prediction-stat">
            <span>Plus de 2,5 buts</span>
            <strong>${this.fmt(p.over25, "%")}</strong>
          </div>

          <div class="prediction-stat">
            <span>Moins de 2,5 buts</span>
            <strong>${this.fmt(p.under25, "%")}</strong>
          </div>

          <div class="prediction-stat">
            <span>Les deux équipes marquent</span>
            <strong>${this.fmt(p.bothTeamsScore, "%")}</strong>
          </div>
        </div>

        <h4>Scores les plus probables</h4>

        <div class="prediction-scores">
          ${scores || "<p>Aucun score calculé.</p>"}
        </div>

        <div class="prediction-confidence">
          <strong>
            Disponibilité des données :
            ${this.fmt(confidence.score, "/100")}
          </strong>

          <span>
            Niveau : ${this.escapeHtml(confidence.level || "non défini")}
          </span>

          <p>${this.escapeHtml(confidence.message || "")}</p>
        </div>

        <p class="dashboard-disclaimer">
          ${this.escapeHtml(
            prediction.warning ||
            "Estimation statistique indicative."
          )}
        </p>

      </section>
    `;
  },

  // ==========================================
  // MESSAGES
  // ==========================================

  showMessage(container, title, message) {
    container.className = "dashboard-empty";

    container.innerHTML = `
      <strong>${this.escapeHtml(title)}</strong>
      <p>${this.escapeHtml(message)}</p>
    `;
  },

  // ==========================================
  // FORMATAGE
  // ==========================================

  fmt(value, suffix = "") {
    if (
      value === null ||
      value === undefined ||
      !Number.isFinite(Number(value))
    ) {
      return "—";
    }

    return `${value}${suffix}`;
  },

  // ==========================================
  // PROTECTION HTML
  // ==========================================

  escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }
};

window.SPORTPULSE_DASHBOARD = Dashboard;

console.log("SPORTPULSE AI — Dashboard v1.6 chargé : statistiques dynamiques");
