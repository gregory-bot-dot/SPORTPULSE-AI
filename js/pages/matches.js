
/* ==========================================
   SPORTPULSE AI — MATCHES ENGINE
   COUNTRY TABS + COMPACT MATCHES + FAVORITES
   DATE NAVIGATION + SEARCH + RESET
   + MODALE DE DÉTAILS
   + ANALYSE DE SECOURS
   + CONFRONTATIONS DIRECTES H2H
   + CONSERVATION DES MATCHS EN CAS D'ERREUR
   + CACHE LOCAL ET RESTAURATION AUTOMATIQUE
========================================== */

const Matches = {
  currentFixtures: [],
  loadedDate: null,
  currentFilter: "all",
  currentLeague: "all",
  currentCountry: "all",
  selectedDate: null,
  searchTerm: "",
  filtersInitialized: false,
  leagueFilterInitialized: false,
  searchInitialized: false,
  favorites: {},
  favoritesLoaded: false,

  // ==========================================
  // INITIALISATION ET DATES
  // ==========================================

  getToday() {
    const date = new Date();

    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("-");
  },

  addDays(dateString, amount) {
    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day + amount));

    return [
      date.getUTCFullYear(),
      String(date.getUTCMonth() + 1).padStart(2, "0"),
      String(date.getUTCDate()).padStart(2, "0")
    ].join("-");
  },

  formatDateLabel(dateString) {
    return new Date(`${dateString}T12:00:00`).toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Europe/Paris"
    });
  },

  ensureDateNavigation() {
    const container = document.getElementById("matches-page-list");

    if (!container || !container.parentNode) return null;

    let nav = document.getElementById("matches-date-navigation");

    if (!nav) {
      nav = document.createElement("div");
      nav.id = "matches-date-navigation";

      nav.style.cssText = `
        display:flex;
        flex-wrap:wrap;
        align-items:center;
        justify-content:space-between;
        gap:9px;
        margin:12px 0;
        padding:12px;
        border:1px solid rgba(255,255,255,.1);
        border-radius:12px;
        background:#111922;
      `;

      nav.innerHTML = `
        <button type="button" data-date-offset="-1">‹ Veille</button>

        <div style="text-align:center;flex:1;min-width:120px">
          <strong data-date-label style="display:block;text-transform:capitalize"></strong>
          <button type="button" data-date-today>Aujourd'hui</button>
        </div>

        <button type="button" data-date-offset="1">Lendemain ›</button>

        <input
          type="date"
          data-date-picker
          aria-label="Choisir une date"
          style="
            width:100%;
            padding:9px;
            border-radius:8px;
            background:#090D12;
            color:white;
            border:1px solid #333;
          "
        >
      `;

      nav.querySelectorAll("button").forEach(button => {
        button.style.cssText = `
          padding:8px 11px;
          border-radius:8px;
          border:1px solid rgba(182,243,74,.3);
          background:rgba(182,243,74,.1);
          color:#B6F34A;
          font-weight:700;
        `;
      });

      nav.addEventListener("click", event => {
        const offsetButton = event.target.closest("[data-date-offset]");

        if (offsetButton) {
          this.changeSelectedDate(Number(offsetButton.dataset.dateOffset));
          return;
        }

        if (event.target.closest("[data-date-today]")) {
          this.selectedDate = this.getToday();
          this.loadToday();
        }
      });

      nav.querySelector("[data-date-picker]")
        .addEventListener("change", event => {
          if (!event.target.value) return;

          this.selectedDate = event.target.value;
          this.loadToday();
        });

      const searchControls = document.getElementById("matches-search-controls");
      const tabs = document.getElementById("matches-country-tabs");

      container.parentNode.insertBefore(
        nav,
        searchControls || tabs || container
      );
    }

    this.renderDateNavigation();

    return nav;
  },

  renderDateNavigation() {
    const nav = document.getElementById("matches-date-navigation");

    if (!nav) return;

    const selected = this.selectedDate || this.getToday();

    const label = nav.querySelector("[data-date-label]");
    const picker = nav.querySelector("[data-date-picker]");

    if (label) label.textContent = this.formatDateLabel(selected);
    if (picker) picker.value = selected;
  },

  changeSelectedDate(offset) {
    const base = this.selectedDate || this.getToday();

    this.selectedDate = this.addDays(base, offset);

    this.loadToday();
  },

  // ==========================================
  // CACHE LOCAL DES MATCHS
  // ==========================================

  getFixturesStorageKey(date) {
    return `sportpulse-fixtures-${date}`;
  },

  saveCachedFixtures(date, fixtures) {
    if (!Array.isArray(fixtures) || !fixtures.length) return;

    try {
      const payload = {
        date,
        savedAt: Date.now(),
        fixtures
      };

      localStorage.setItem(
        this.getFixturesStorageKey(date),
        JSON.stringify(payload)
      );

      this.cleanFixturesCache();

    } catch (error) {
      console.warn("Sauvegarde locale des matchs impossible :", error);
    }
  },

  restoreCachedFixtures(date) {
    try {
      const raw = localStorage.getItem(
        this.getFixturesStorageKey(date)
      );

      if (!raw) return false;

      const cached = JSON.parse(raw);

      if (
        cached.date !== date ||
        !Array.isArray(cached.fixtures) ||
        !cached.fixtures.length
      ) {
        return false;
      }

      this.currentFixtures = cached.fixtures;
      this.loadedDate = date;

      return true;

    } catch (error) {
      console.warn("Lecture du cache des matchs impossible :", error);
      return false;
    }
  },

  clearCachedFixtures(date) {
    try {
      localStorage.removeItem(
        this.getFixturesStorageKey(date)
      );
    } catch (error) {
      console.warn("Suppression du cache impossible :", error);
    }
  },

  cleanFixturesCache() {
    try {
      const prefix = "sportpulse-fixtures-";
      const entries = [];

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);

        if (!key || !key.startsWith(prefix)) continue;

        try {
          const value = JSON.parse(localStorage.getItem(key));

          entries.push({
            key,
            savedAt: Number(value?.savedAt || 0)
          });
        } catch (error) {
          localStorage.removeItem(key);
        }
      }

      entries.sort((a, b) => b.savedAt - a.savedAt);

      entries.slice(10).forEach(entry => {
        localStorage.removeItem(entry.key);
      });

    } catch (error) {
      console.warn("Nettoyage du cache impossible :", error);
    }
  },

  dispatchFixturesLoaded(date) {
    window.dispatchEvent(
      new CustomEvent("sportpulse:fixtures-loaded", {
        detail: {
          fixtures: this.currentFixtures,
          date,
          cached: true
        }
      })
    );
  },

  // ==========================================
  // FAVORIS
  // ==========================================

  loadFavorites() {
    if (this.favoritesLoaded) return;

    try {
      const saved = localStorage.getItem("sportpulse-favorites");
      this.favorites = saved ? JSON.parse(saved) : {};
    } catch (error) {
      this.favorites = {};
    }

    this.favoritesLoaded = true;
  },

  saveFavorites() {
    try {
      localStorage.setItem(
        "sportpulse-favorites",
        JSON.stringify(this.favorites)
      );
    } catch (error) {}
  },

  isFavorite(fixtureId) {
    this.loadFavorites();

    return Boolean(this.favorites[String(fixtureId)]);
  },

  toggleFavorite(match) {
    this.loadFavorites();

    const fixtureId = String(match.fixture?.id || "");

    if (!fixtureId) return;

    if (this.favorites[fixtureId]) {
      delete this.favorites[fixtureId];
    } else {
      this.favorites[fixtureId] = match;
    }

    this.saveFavorites();
    this.renderFilteredMatches();
    this.renderCountryTabs();
  },

  getFavoriteFixtures() {
    this.loadFavorites();

    return Object.values(this.favorites)
      .filter(match => match?.fixture?.id);
  },

  // ==========================================
  // STATUTS ET FORMATS
  // ==========================================

  getStatus(status) {
    const liveStatuses = ["1H", "HT", "2H", "ET", "BT", "P", "LIVE"];

    if (["FT", "AET", "PEN"].includes(status)) {
      return { label: "Terminé", type: "finished" };
    }

    if (liveStatuses.includes(status)) {
      return { label: "En direct", type: "live" };
    }

    if (status === "PST") {
      return { label: "Reporté", type: "postponed" };
    }

    if (status === "CANC") {
      return { label: "Annulé", type: "cancelled" };
    }

    return { label: "À venir", type: "upcoming" };
  },

  formatTime(dateString) {
    if (!dateString) return "--:--";

    return new Date(dateString).toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Paris"
    });
  },

  getCountry(match) {
    return match.league?.country || "Autres pays";
  },

  getLeagueKey(match) {
    return String(match.league?.id || match.league?.name || "unknown");
  },

  // ==========================================
  // IMAGES ET ÉQUIPES
  // ==========================================

  createFlag(url, className = "match-country-flag") {
    if (!url) return null;

    const flag = document.createElement("img");

    flag.src = url;
    flag.alt = "";
    flag.className = className;
    flag.loading = "lazy";

    flag.onerror = () => {
      flag.style.display = "none";
    };

    return flag;
  },

  createTeam(name, logo, side) {
    const team = document.createElement("div");

    team.className = `match-team match-team-${side}`;

    const image = document.createElement("img");

    image.className = "match-team-logo";
    image.alt = "";
    image.loading = "lazy";

    if (logo) {
      image.src = logo;

      image.onerror = () => {
        image.style.display = "none";
      };
    } else {
      image.style.display = "none";
    }

    const label = document.createElement("strong");

    label.className = "match-team-name";
    label.textContent = name || "Équipe inconnue";

    team.append(image, label);

    return team;
  },

  createLeagueHeader(leagueData) {
    const league = document.createElement("div");

    league.className = "match-league";

    const flag = this.createFlag(leagueData.flag);

    if (flag) league.appendChild(flag);

    const details = document.createElement("div");
    details.className = "match-league-details";

    const name = document.createElement("span");

    name.className = "match-league-name";
    name.textContent = leagueData.name || "Compétition";

    details.appendChild(name);

    const metadata = [];

    if (leagueData.country) metadata.push(leagueData.country);
    if (leagueData.season) metadata.push(`Saison ${leagueData.season}`);

    if (metadata.length) {
      const info = document.createElement("small");

      info.className = "match-league-info";
      info.textContent = metadata.join(" • ");

      details.appendChild(info);
    }

    league.appendChild(details);

    return league;
  },

  // ==========================================
  // CARTE DE MATCH
  // ==========================================

  createCard(match) {
    const card = document.createElement("article");

    card.className = "dashboard-match-card";

    const fixtureId = String(match.fixture?.id || "");

    card.dataset.fixtureId = fixtureId;
    card.dataset.homeTeam = match.teams?.home?.name || "";
    card.dataset.awayTeam = match.teams?.away?.name || "";
    card.dataset.leagueId = match.league?.id || "";

    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");

    const league = this.createLeagueHeader({
      name: match.league?.name,
      flag: match.league?.flag,
      country: match.league?.country,
      season: match.league?.season
    });

    const statusInfo = this.getStatus(match.fixture?.status?.short);

    const status = document.createElement("span");

    status.className = `match-status ${statusInfo.type}`;
    status.textContent = statusInfo.label;

    const teams = document.createElement("div");

    teams.className = "dashboard-match-teams";

    const home = this.createTeam(
      match.teams?.home?.name,
      match.teams?.home?.logo,
      "home"
    );

    const away = this.createTeam(
      match.teams?.away?.name,
      match.teams?.away?.logo,
      "away"
    );

    const score = document.createElement("strong");

    score.className = "match-score";

    const goals = match.goals || {};

    const hasScore =
      goals.home !== null &&
      goals.home !== undefined &&
      goals.away !== null &&
      goals.away !== undefined;

    score.textContent = hasScore
      ? `${goals.home} - ${goals.away}`
      : "VS";

    teams.append(home, score, away);

    const footer = document.createElement("div");

    footer.className = "match-card-footer";

    const time = document.createElement("span");

    time.textContent =
      statusInfo.type === "upcoming"
        ? this.formatTime(match.fixture?.date)
        : match.fixture?.status?.elapsed
          ? `${match.fixture.status.elapsed}'`
          : "";

    const footerLeft = document.createElement("div");

    footerLeft.className = "match-card-footer-left";
    footerLeft.append(status, time);

    const favoriteButton = document.createElement("button");

    favoriteButton.type = "button";
    favoriteButton.className = "match-favorite-button";

    const favorite = this.isFavorite(fixtureId);

    favoriteButton.textContent = favorite ? "★" : "☆";
    favoriteButton.classList.toggle("active", favorite);

    favoriteButton.setAttribute(
      "aria-label",
      favorite ? "Retirer des favoris" : "Ajouter aux favoris"
    );

    favoriteButton.addEventListener("click", event => {
      event.stopPropagation();
      event.preventDefault();

      this.toggleFavorite(match);
    });

    footer.append(footerLeft, favoriteButton);

    card.dataset.status = statusInfo.type;

    card.append(league, teams, footer);

    card.addEventListener("click", () => {
      this.openMatchDetails(match);
    });

    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        this.openMatchDetails(match);
      }
    });

    return card;
  },

  // ==========================================
  // MODALE DE DÉTAILS
  // ==========================================

  openMatchDetails(match) {
    const old = document.getElementById("sportpulse-match-modal");

    if (old) old.remove();

    const overlay = document.createElement("div");

    overlay.id = "sportpulse-match-modal";
    overlay.className = "match-modal-overlay";

    const numeric = /^\d+$/.test(String(match.fixture?.id));

    const home = match.teams?.home?.name || "Équipe domicile";
    const away = match.teams?.away?.name || "Équipe extérieure";

    const date = match.fixture?.date || new Date().toISOString();

    const score =
      match.goals?.home != null && match.goals?.away != null
        ? `${match.goals.home} - ${match.goals.away}`
        : "VS";

    overlay.innerHTML = `
      <div class="match-modal">
        <button class="match-modal-close" id="match-modal-close">✕</button>

        <div class="match-modal-header">
          <div class="match-league-name" style="font-size:12px;opacity:.6;">
            ${this.escapeHTML(match.league?.name || "Compétition")}
          </div>

          <div class="match-modal-teams">
            <span>${this.escapeHTML(home)}</span>
            <span class="match-modal-score">${this.escapeHTML(score)}</span>
            <span>${this.escapeHTML(away)}</span>
          </div>

          <div style="font-size:12px;opacity:.6;margin-top:8px;">
            ${this.formatDateLabel(date.split("T")[0])}
            • ${this.formatTime(date)}
          </div>
        </div>

        <div
          class="match-modal-body"
          id="match-modal-body"
          data-fixture-id="${this.escapeHTML(match.fixture?.id)}"
        >
          ${
            numeric
              ? `
                <div id="match-statistics">
                  <div class="loading-spinner">
                    ⏳ Chargement des statistiques...
                  </div>
                </div>
              `
              : `
                <div class="loading-spinner">
                  ⏳ Chargement de l'analyse...
                </div>
              `
          }
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById("match-modal-close")
      ?.addEventListener("click", () => overlay.remove());

    overlay.addEventListener("click", event => {
      if (event.target === overlay) overlay.remove();
    });

    if (numeric) {
      this.loadMatchStatistics(match.fixture.id);
    } else {
      this.loadFallbackTeamAnalysis(match);
    }
  },

  // ==========================================
  // ANALYSE DE SECOURS + H2H + POISSON
  // ==========================================

  async loadFallbackTeamAnalysis(match) {
    const body = document.getElementById("match-modal-body");

    if (!body) return;

    const fixtureId = String(match.fixture?.id ?? "");

    const home = match.teams?.home?.name;
    const away = match.teams?.away?.name;

    const leagueName = String(match.league?.name || "")
      .trim()
      .toLowerCase();

    const leagues = {
      "bundesliga": "bundesliga",
      "1. bundesliga": "bundesliga",
      "german bundesliga": "bundesliga",
      "premier league": "epl",
      "english premier league": "epl",
      "ligue 1": "ligue1",
      "ligue 2": "ligue2",
      "la liga": "laliga",
      "laliga": "laliga",
      "serie a": "seriea",
      "champions league": "ucl",
      "uefa champions league": "ucl",
      "europa league": "uel",
      "uefa europa league": "uel"
    };

    const league = leagues[leagueName];

    const safe = value => this.escapeHTML(value);

    const show = value =>
      value == null ? "—" : value;

    const rate = value =>
      value == null ? "—" : `${value} %`;

    if (!home || !away || !league) {
      body.innerHTML = `
        <p style="text-align:center;opacity:.7;">
          Analyse indisponible pour cette compétition.
        </p>
      `;
      return;
    }

    try {
      if (!window.SPORTPULSE_DATA?.getTeamForm) {
        throw new Error("Le module de données n'est pas disponible.");
      }

      const [homeData, awayData] = await Promise.all([
        window.SPORTPULSE_DATA.getTeamForm(
          home,
          home,
          league,
          "api-ninjas"
        ),

        window.SPORTPULSE_DATA.getTeamForm(
          away,
          away,
          league,
          "api-ninjas"
        )
      ]);

      let h2hMatches = [];

      try {
        if (window.SPORTPULSE_DATA?.getHeadToHead) {
          const h2hData =
            await window.SPORTPULSE_DATA.getHeadToHead(
              home,
              away,
              home,
              away,
              league
            );

          h2hMatches = Array.isArray(h2hData)
            ? h2hData
            : Array.isArray(h2hData?.response)
              ? h2hData.response
              : [];
        }
      } catch (h2hError) {
        console.warn("H2H indisponible :", h2hError);
      }

      const current = document.getElementById("match-modal-body");

      if (!current || current.dataset.fixtureId !== fixtureId) return;

      const engine = window.SPORTPULSE_ANALYSIS;
      const predictor = window.SPORTPULSE_PREDICTION;

      if (!engine || !predictor) {
        throw new Error("Les moteurs d'analyse ne sont pas chargés.");
      }

      if (!Array.isArray(homeData) || !Array.isArray(awayData)) {
        throw new Error("Les données de forme reçues sont invalides.");
      }

      const hs = engine.summarize(homeData, home);
      const as = engine.summarize(awayData, away);

      const hf = engine.getFormString(homeData, home);
      const af = engine.getFormString(awayData, away);

      const prediction = predictor.predict(hs, as);

      const panel = (name, stats, form) => `
        <section style="
          background:#111922;
          border:1px solid rgba(255,255,255,.08);
          border-radius:12px;
          padding:14px;
          margin:12px 0;
        ">
          <h4 style="color:#B6F34A;margin:0 0 10px;">
            ${safe(name)}
          </h4>

          <p>
            Matchs analysés :
            <strong>${show(stats.matches)}</strong>
          </p>

          <p>
            Victoires : <strong>${show(stats.wins)}</strong>
            · Nuls : <strong>${show(stats.draws)}</strong>
            · Défaites : <strong>${show(stats.losses)}</strong>
          </p>

          <p>
            Buts marqués / match :
            <strong>${show(stats.averageGoalsFor)}</strong>
          </p>

          <p>
            Buts encaissés / match :
            <strong>${show(stats.averageGoalsAgainst)}</strong>
          </p>

          <p>
            Clean sheets :
            <strong>${rate(stats.cleanSheetRate)}</strong>
          </p>

          <p>
            Plus de 2,5 buts :
            <strong>${rate(stats.over25Rate)}</strong>
          </p>

          <p>
            Forme récente :
            <strong>${safe(form || "Indisponible")}</strong>
          </p>
        </section>
      `;

      const h2hHTML = `
        <h3 style="color:#B6F34A;margin:22px 0 12px;">
          Confrontations directes
        </h3>

        <section style="
          background:#111922;
          border:1px solid rgba(255,255,255,.08);
          border-radius:12px;
          padding:14px;
        ">
          ${
            h2hMatches.length
              ? h2hMatches.slice(0, 5).map(item => {
                  const h =
                    item.teams?.home?.name ||
                    item.home_team ||
                    "Équipe domicile";

                  const a =
                    item.teams?.away?.name ||
                    item.away_team ||
                    "Équipe extérieure";

                  const gh =
                    item.goals?.home ??
                    item.home_score ??
                    "-";

                  const ga =
                    item.goals?.away ??
                    item.away_score ??
                    "-";

                  const rawDate =
                    item.fixture?.date ||
                    item.date;

                  const d = rawDate
                    ? new Date(rawDate).toLocaleDateString("fr-FR")
                    : "";

                  return `
                    <div style="
                      display:flex;
                      justify-content:space-between;
                      align-items:center;
                      gap:10px;
                      padding:10px 0;
                      border-bottom:1px solid rgba(255,255,255,.07);
                    ">
                      <span>${safe(h)} – ${safe(a)}</span>

                      <strong>
                        ${safe(String(gh))} - ${safe(String(ga))}
                      </strong>

                      <small style="opacity:.6;">
                        ${safe(d)}
                      </small>
                    </div>
                  `;
                }).join("")
              : `
                <p style="opacity:.65;">
                  Aucune confrontation directe récente disponible.
                </p>
              `
          }
        </section>
      `;

      let predictionHTML = `
        <h3 style="color:#B6F34A;margin:20px 0 10px;">
          Analyse prédictive — Poisson
        </h3>
      `;

      if (prediction?.available && prediction.probabilities) {
        const probabilities = prediction.probabilities;
        const expected = prediction.expectedGoals || {};
        const scores = prediction.mostLikelyScores || [];
        const confidence = prediction.confidence || {};

        predictionHTML += `
          <section style="
            background:#111922;
            border:1px solid rgba(182,243,74,.25);
            border-radius:12px;
            padding:14px;
          ">
            <p>
              ${safe(home)} :
              <strong>${show(probabilities.homeWin)} %</strong>
            </p>

            <p>
              Match nul :
              <strong>${show(probabilities.draw)} %</strong>
            </p>

            <p>
              ${safe(away)} :
              <strong>${show(probabilities.awayWin)} %</strong>
            </p>

            <p>
              Buts attendus :
              <strong>
                ${show(expected.home)} - ${show(expected.away)}
              </strong>
            </p>

            <p>
              Plus de 2,5 buts :
              <strong>${show(probabilities.over25)} %</strong>
            </p>

            <p>
              Moins de 2,5 buts :
              <strong>${show(probabilities.under25)} %</strong>
            </p>

            <p>
              Les deux équipes marquent :
              <strong>${show(probabilities.bothTeamsScore)} %</strong>
            </p>

            <h4>Scores les plus probables</h4>

            ${
              scores.length
                ? scores.map(item => `
                    <p>
                      ${safe(item.score)} :
                      <strong>${show(item.probability)} %</strong>
                    </p>
                  `).join("")
                : "<p>Scores non disponibles.</p>"
            }

            <p style="font-size:11px;opacity:.65;">
              Indice de disponibilité des données :
              ${show(confidence.score)}/100
              (${safe(confidence.level || "Non précisé")}).
            </p>
          </section>
        `;
      } else {
        predictionHTML += `
          <p style="opacity:.75;">
            ${safe(
              prediction?.reason ||
              "Données insuffisantes pour calculer une prédiction."
            )}
          </p>

          <p style="font-size:12px;opacity:.65;">
            Matchs disponibles :
            ${show(prediction?.homeMatches ?? hs.matches)}
            pour ${safe(home)} et
            ${show(prediction?.awayMatches ?? as.matches)}
            pour ${safe(away)}.
          </p>
        `;
      }

      current.innerHTML = `
        <h3 style="color:#B6F34A;">
          Forme récente des équipes
        </h3>

        ${panel(home, hs, hf)}
        ${panel(away, as, af)}
        ${h2hHTML}
        ${predictionHTML}

        <p style="font-size:11px;opacity:.55;margin-top:16px;">
          Source : API Ninjas. Les statistiques détaillées du match
          (possession, tirs, corners) ne sont pas disponibles via cette
          source. Les estimations sont indicatives et ne garantissent
          aucun résultat.
        </p>
      `;

    } catch (error) {
      console.error("Erreur analyse de secours :", error);

      const current = document.getElementById("match-modal-body");

      if (!current || current.dataset.fixtureId !== fixtureId) return;

      current.innerHTML = `
        <p style="color:#fca5a5;text-align:center;">
          Impossible de récupérer la forme récente des équipes.
        </p>

        <p style="opacity:.6;text-align:center;font-size:12px;">
          ${safe(error.message || "Erreur inconnue")}
        </p>
      `;
    }
  },

  // ==========================================
  // STATISTIQUES API-FOOTBALL
  // ==========================================

  async loadMatchStatistics(fixtureId) {
    const container = document.getElementById("match-statistics");

    if (!container) return;

    try {
      const stats =
        await window.SPORTPULSE_DATA.getMatchStatistics(fixtureId);

      if (!stats || !stats.length) {
        container.innerHTML = `
          <p class="empty-state">
            Aucune statistique disponible pour cette rencontre.
          </p>
        `;
        return;
      }

      container.innerHTML = stats.map(item => `
        <div class="stat-row">
          <span>
            ${this.escapeHTML(item.type || "Statistique")}
          </span>

          <strong>
            ${this.escapeHTML(String(item.home ?? "-"))}
            -
            ${this.escapeHTML(String(item.away ?? "-"))}
          </strong>
        </div>
      `).join("");

    } catch (error) {
      console.error("Erreur statistiques :", error);

      container.innerHTML = `
        <p class="empty-state">
          Les statistiques détaillées ne sont pas disponibles.
        </p>
      `;
    }
  },

  // ==========================================
  // SÉCURITÉ HTML
  // ==========================================

  escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);
  },

  // ==========================================
  // STYLES
  // ==========================================

  injectStyles() {
    if (document.getElementById("sportpulse-match-styles")) return;

    const style = document.createElement("style");

    style.id = "sportpulse-match-styles";

    style.textContent = `
      .match-modal-overlay {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(0,0,0,.82);
        overflow-y: auto;
      }

      .match-modal {
        width: 100%;
        max-width: 760px;
        max-height: 92vh;
        overflow-y: auto;
        padding: 22px;
        border: 1px solid rgba(255,255,255,.1);
        border-radius: 18px;
        background: #111827;
        color: #f8fafc;
      }

      .match-modal-close {
        float: right;
        border: 0;
        background: transparent;
        color: #fff;
        font-size: 26px;
        cursor: pointer;
      }

      .match-analysis-section {
        margin-top: 20px;
        padding: 16px;
        border-radius: 12px;
        background: rgba(255,255,255,.04);
      }

      .match-analysis-section h3 {
        margin: 0 0 12px;
        color: #b7f34a;
      }

      .match-form-row {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        padding: 8px 0;
        border-bottom: 1px solid rgba(255,255,255,.08);
      }

      .match-prediction-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
      }

      .match-prediction-item {
        padding: 12px 8px;
        border-radius: 10px;
        background: rgba(183,243,74,.08);
        text-align: center;
      }

      .match-prediction-item strong {
        display: block;
        margin-top: 5px;
        color: #b7f34a;
        font-size: 20px;
      }

      .match-analysis-error {
        color: #fca5a5;
      }

      .matches-search-container {
        display: block !important;
        width: 100% !important;
        margin: 15px 0 10px !important;
      }

      #matches-search {
        display: block !important;
        width: 100% !important;
        min-height: 48px !important;
        padding: 14px 16px !important;
        background: #111922 !important;
        color: #ffffff !important;
        border: 1px solid rgba(182,243,74,0.35) !important;
        border-radius: 12px !important;
        font-size: 16px !important;
        box-sizing: border-box !important;
        opacity: 1 !important;
        visibility: visible !important;
      }

      #matches-search::placeholder {
        color: #9ca3af !important;
      }

      .matches-status-filters {
        display: flex !important;
        flex-wrap: wrap !important;
        gap: 8px !important;
        margin: 10px 0 15px !important;
      }

      .matches-status-filters button {
        flex: 1 1 auto !important;
        min-height: 40px !important;
        padding: 10px !important;
        border-radius: 10px !important;
      }

      .matches-toolbar {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 8px !important;
        margin-bottom: 16px !important;
      }

      @media(max-width:600px) {
        .match-modal {
          padding: 15px;
        }

        .match-prediction-grid {
          grid-template-columns: 1fr;
        }
      }
    `;

    document.head.appendChild(style);
  },

  // ==========================================
  // REGROUPEMENT PAR PAYS
  // ==========================================

  groupMatchesByCountry(matches) {
    const groups = {};

    (matches || []).forEach(match => {
      const country =
        match.league?.country ||
        match.country ||
        "Autres compétitions";

      if (!groups[country]) groups[country] = [];

      groups[country].push(match);
    });

    return groups;
  },

  renderCountryGroups(matches) {
    const fragment = document.createDocumentFragment();

    const groups = this.groupMatchesByCountry(matches);

    Object.entries(groups).forEach(([country, games]) => {
      const section = document.createElement("section");

      section.className = "country-group";

      const heading = document.createElement("h3");

      heading.textContent = country;

      const list = document.createElement("div");

      list.className = "country-matches";

      games.forEach(match => {
        list.appendChild(this.createCard(match));
      });

      section.append(heading, list);

      fragment.appendChild(section);
    });

    return fragment;
  },

  // ==========================================
  // FILTRAGE DES MATCHS
  // ==========================================

  getFilteredMatches() {
    let matches = [...this.currentFixtures];

    if (this.currentFilter !== "all") {
      matches = matches.filter(match => {
        const status = match.fixture?.status?.short;

        if (this.currentFilter === "live") {
          return [
            "1H", "2H", "HT", "ET", "BT", "P", "LIVE"
          ].includes(status);
        }

        if (this.currentFilter === "upcoming") {
          return ![
            "1H", "2H", "HT", "ET", "BT", "P", "LIVE",
            "FT", "AET", "PEN", "CANC", "PST"
          ].includes(status);
        }

        if (this.currentFilter === "finished") {
          return ["FT", "AET", "PEN"].includes(status);
        }

        return true;
      });
    }

    if (this.currentLeague !== "all") {
      matches = matches.filter(match =>
        this.getLeagueKey(match) === String(this.currentLeague)
      );
    }

    if (this.currentCountry !== "all") {
      matches = matches.filter(match =>
        this.getCountry(match) === this.currentCountry
      );
    }

    const query = String(this.searchTerm || "")
      .toLowerCase()
      .trim();

    if (query) {
      matches = matches.filter(match => {
        const text = [
          match.teams?.home?.name,
          match.teams?.away?.name,
          match.league?.name
        ].join(" ").toLowerCase();

        return text.includes(query);
      });
    }

    return matches;
  },

  renderFilteredMatches() {
    const container = document.getElementById("matches-list");

    if (!container) return;

    const matches = this.getFilteredMatches();

    if (!matches.length) {
      container.innerHTML = `
        <div class="empty-state">
          Aucun match ne correspond aux filtres.
        </div>
      `;

      return;
    }

    container.replaceChildren(
      this.renderCountryGroups(matches)
    );
  },

  // ==========================================
  // CHARGEMENT DES MATCHS + CACHE
  // ==========================================

  async loadToday() {
    const pageContainer = document.getElementById("matches-list");

    const dashboardContainer =
      document.getElementById("dashboard-matches");

    const date = this.selectedDate || this.getToday();

    // Restaurer le cache si les matchs ne sont pas déjà en mémoire.
    if (
      this.loadedDate !== date ||
      !Array.isArray(this.currentFixtures) ||
      !this.currentFixtures.length
    ) {
      this.restoreCachedFixtures(date);
    }

    // Réafficher immédiatement les matchs sauvegardés.
    const hasCachedMatches =
      this.loadedDate === date &&
      Array.isArray(this.currentFixtures) &&
      this.currentFixtures.length > 0;

    if (hasCachedMatches) {
      if (pageContainer) {
        this.renderFilteredMatches();
      }

      if (dashboardContainer) {
        dashboardContainer.replaceChildren(
          this.renderCountryGroups(this.currentFixtures)
        );
      }

      // Synchroniser les compteurs et modules du Dashboard.
      this.dispatchFixturesLoaded(date);
    }

    const hasExistingMatches =
      this.loadedDate === date &&
      Array.isArray(this.currentFixtures) &&
      this.currentFixtures.length > 0;

    // Ne pas effacer les matchs déjà affichés.
    if (!hasExistingMatches) {
      [pageContainer, dashboardContainer].forEach(container => {
        if (container) {
          container.innerHTML = `
            <div class="loading-state">
              ⏳ Récupération des matchs...
            </div>
          `;
        }
      });
    }

    try {
      if (!window.SPORTPULSE_DATA) {
        throw new Error("Service sportif indisponible.");
      }

      const data =
        await window.SPORTPULSE_DATA.getFixtures(date);

      const newFixtures = Array.isArray(data)
        ? data
        : Array.isArray(data?.response)
          ? data.response
          : [];

      // Mettre à jour les matchs après réception des données.
      this.currentFixtures = newFixtures;
      this.loadedDate = date;

      // Sauvegarder les résultats non vides.
      if (newFixtures.length) {
        this.saveCachedFixtures(date, newFixtures);
      } else {
        // Une réponse valide sans match remplace l'ancien cache.
        this.clearCachedFixtures(date);
      }

      // Transmettre les matchs au Dashboard.
      window.dispatchEvent(
        new CustomEvent("sportpulse:fixtures-loaded", {
          detail: {
            fixtures: this.currentFixtures,
            date,
            cached: false
          }
        })
      );

      if (pageContainer) {
        this.renderFilteredMatches();
      }

      if (dashboardContainer) {
        if (!this.currentFixtures.length) {
          dashboardContainer.innerHTML =
            "<p>Aucun match disponible pour cette date.</p>";
        } else {
          dashboardContainer.replaceChildren(
            this.renderCountryGroups(this.currentFixtures)
          );
        }
      }

      if (!this.currentFixtures.length) {
        console.warn("SPORTPULSE : aucun match retourné.");
      }

      this.renderDateNavigation();

      const dateLabel =
        document.getElementById("matches-selected-date");

      if (dateLabel) {
        dateLabel.textContent = date;
      }

    } catch (error) {
      console.error("Erreur chargement matchs :", error);

      // Conserver les matchs restaurés ou déjà chargés pour cette date.
      if (
        this.loadedDate === date &&
        Array.isArray(this.currentFixtures) &&
        this.currentFixtures.length > 0
      ) {
        if (pageContainer) {
          this.renderFilteredMatches();
        }

        if (dashboardContainer) {
          dashboardContainer.replaceChildren(
            this.renderCountryGroups(this.currentFixtures)
          );
        }

        const warning = document.createElement("div");

        warning.className = "empty-state";
        warning.innerHTML = `
          <strong>Actualisation momentanément indisponible</strong>
          <p>Les derniers matchs récupérés sont conservés.</p>
        `;

        if (pageContainer) {
          pageContainer.prepend(warning.cloneNode(true));
        }

        if (dashboardContainer) {
          dashboardContainer.prepend(warning);
        }

        this.dispatchFixturesLoaded(date);

        return;
      }

      const message = `
        <div class="empty-state">
          <strong>Erreur de chargement</strong>
          <p>
            ${this.escapeHTML(error.message || "Erreur inconnue")}
          </p>
        </div>
      `;

      if (pageContainer) pageContainer.innerHTML = message;

      if (dashboardContainer) {
        dashboardContainer.innerHTML = message;
      }
    }
  },

  // ==========================================
  // ÉVÉNEMENTS
  // ==========================================

  bindEvents() {
    document.getElementById("matches-refresh")
      ?.addEventListener("click", () => {
        this.loadToday();
      });

    document.getElementById("matches-search")
      ?.addEventListener("input", event => {
        this.searchTerm = event.target.value || "";

        this.renderFilteredMatches();
      });

    document.querySelectorAll("[data-match-status]")
      .forEach(button => {
        button.addEventListener("click", () => {
          this.currentFilter = button.dataset.matchStatus;

          this.renderFilteredMatches();
        });
      });

    document.getElementById("matches-previous-day")
      ?.addEventListener("click", () => {
        this.changeDate(-1);
      });

    document.getElementById("matches-next-day")
      ?.addEventListener("click", () => {
        this.changeDate(1);
      });
  },

  changeDate(offset) {
    const current = new Date(
      `${this.selectedDate || this.getToday()}T12:00:00`
    );

    current.setDate(current.getDate() + offset);

    this.selectedDate = [
      current.getFullYear(),
      String(current.getMonth() + 1).padStart(2, "0"),
      String(current.getDate()).padStart(2, "0")
    ].join("-");

    const dateLabel =
      document.getElementById("matches-selected-date");

    if (dateLabel) {
      dateLabel.textContent = this.selectedDate;
    }

    this.loadToday();
  },

  // ==========================================
  // RENDU DE LA PAGE
  // ==========================================

  render() {
    this.injectStyles();

    return `
      <section class="matches-page">

        <header class="page-header">
          <div>
            <h1>Matchs</h1>
            <p>Calendrier et résultats des rencontres</p>
          </div>

          <button type="button" id="matches-refresh">
            Actualiser
          </button>
        </header>

        <div class="matches-search-container">
          <input
            id="matches-search"
            type="search"
            placeholder="🔎 Rechercher une équipe ou une compétition..."
            autocomplete="off"
          >
        </div>

        <div class="matches-status-filters">
          <button type="button" data-match-status="all">
            Tous
          </button>

          <button type="button" data-match-status="live">
            🔴 En direct
          </button>

          <button type="button" data-match-status="upcoming">
            À venir
          </button>

          <button type="button" data-match-status="finished">
            Terminés
          </button>
        </div>

        <div class="matches-toolbar">
          <button type="button" id="matches-previous-day">
            ← Jour précédent
          </button>

          <strong id="matches-selected-date">
            ${this.escapeHTML(this.selectedDate || this.getToday())}
          </strong>

          <button type="button" id="matches-next-day">
            Jour suivant →
          </button>
        </div>

        <div id="matches-list">
          <div class="loading-state">
            Chargement des matchs...
          </div>
        </div>

      </section>
    `;
  },

  // ==========================================
  // ENTRÉE DANS LA PAGE
  // ==========================================

  onEnter() {
    this.injectStyles();

    this.bindEvents();

    this.loadToday();
  }
};

window.SPORTPULSE_MATCHES = Matches;
