
/* ==========================================
   SPORTPULSE AI — SPORTS DATA SERVICE
   API-FOOTBALL + API NINJAS
   Version 1.1 — fournisseur explicite
========================================== */

const SportsData = {
  provider: {
    name: "API-Football + API Ninjas",
    status: "connected"
  },

  getApiBaseUrl() {
    return window.SPORTPULSE_CONFIG?.API_BASE_URL || "";
  },

  async request(endpoint) {
    const baseUrl = this.getApiBaseUrl();

    if (!baseUrl) {
      throw new Error("Connexion au serveur sportif non configurée.");
    }

    try {
      const response = await fetch(
        `${baseUrl.replace(/\/$/, "")}${endpoint}`
      );

      if (!response.ok) {
        let message = `Erreur serveur : ${response.status}`;
        try {
          const errorData = await response.json();
          message = errorData.error || errorData.message || message;
        } catch {}
        throw new Error(message);
      }

      const data = await response.json();

      if (data && typeof data === "object" && !Array.isArray(data)) {
        if (data.errors && Object.keys(data.errors).length > 0) {
          throw new Error(JSON.stringify(data.errors));
        }

        if (data.success === false) {
          throw new Error(
            data.message || data.error ||
            "Le fournisseur n'a pas retourné de données."
          );
        }
      }

      return data;
    } catch (error) {
      console.error("SPORTPULSE DATA ERROR:", error);
      throw error;
    }
  },

  normalizeFixtures(data) {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.response)) return data.response;
    return [];
  },

  async getFixtures(date) {
    return this.request(
      `/football/fixtures?date=${encodeURIComponent(date)}`
    );
  },

  async getLiveMatches() {
    return this.request("/football/live");
  },

  async getLeagues() {
    return this.request("/football/leagues");
  },

  async getMatchStatistics(fixtureId) {
    if (!fixtureId) {
      throw new Error("Identifiant du match manquant.");
    }

    if (String(fixtureId).startsWith("ninjas:")) {
      throw new Error(
        "Les statistiques détaillées ne sont pas disponibles pour ce match via le fournisseur de secours."
      );
    }

    return this.request(
      `/football/statistics?fixture=${encodeURIComponent(fixtureId)}`
    );
  },

  // HISTORIQUE D'UNE ÉQUIPE
  async getTeamForm(teamId, teamName, league, provider = "auto") {
    if (!teamId || !teamName) {
      throw new Error("Identifiant ou nom de l'équipe manquant.");
    }

    const params = new URLSearchParams({
      team: String(teamId),
      name: String(teamName)
    });

    if (league) params.set("league", league);
    if (provider) params.set("provider", provider);

    const data = await this.request(
      `/football/team-form?${params.toString()}`
    );

    const matches = this.normalizeFixtures(data);

    if (!matches.length) {
      throw new Error(
        `Aucun historique trouvé pour ${teamName}.`
      );
    }

    return matches;
  },

  async getHeadToHead(
    homeId,
    awayId,
    homeName,
    awayName,
    league
  ) {
    if (!homeId || !awayId || String(homeId) === String(awayId)) {
      throw new Error("Identifiants des équipes invalides.");
    }

    const params = new URLSearchParams({
      home: String(homeId),
      away: String(awayId)
    });

    if (homeName) params.set("homeName", homeName);
    if (awayName) params.set("awayName", awayName);
    if (league) params.set("league", league);

    return this.request(
      `/football/head-to-head?${params.toString()}`
    );
  },

  getStatus() {
    return this.provider;
  }
};

window.SPORTPULSE_DATA = SportsData;
