/* ==========================================
   SPORTPULSE AI — ANALYSIS ENGINE
   Statistiques réelles sur les 10 derniers matchs
   Version 1.1 + Phase 1 (analyzeMatch)
========================================== */

const AnalysisEngine = {

  MAX_MATCHES: 10,

  // ✅ FIX Phase 1 — accepte tableau direct OU {response: [...]}
  getFinishedMatches(data) {
    const matches = Array.isArray(data)
      ? data
      : Array.isArray(data?.response)
        ? data.response
        : [];

    return matches
      .filter(match => {
        const status = match.fixture?.status?.short;

        const home = Number(match.goals?.home);
        const away = Number(match.goals?.away);

        return (
          ["FT", "AET", "PEN"].includes(status) &&
          Number.isFinite(home) &&
          Number.isFinite(away)
        );
      })
      .sort((a, b) =>
        new Date(b.fixture?.date || 0) -
        new Date(a.fixture?.date || 0)
      )
      .slice(0, this.MAX_MATCHES);
  },

  summarize(data, teamId) {
    const matches = this.getFinishedMatches(data);

    const stats = {
      matches: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      cleanSheets: 0,
      failedToScore: 0,
      over25: 0,
      bothScored: 0,

      home: {
        matches: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        goalsFor: 0,
        goalsAgainst: 0
      },

      away: {
        matches: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        goalsFor: 0,
        goalsAgainst: 0
      }
    };

    for (const match of matches) {
      const homeId = match.teams?.home?.id;
      const awayId = match.teams?.away?.id;

      const isHome = String(homeId) === String(teamId);
      const isAway = String(awayId) === String(teamId);

      if (!isHome && !isAway) continue;

      const scored = Number(
        isHome ? match.goals.home : match.goals.away
      );

      const conceded = Number(
        isHome ? match.goals.away : match.goals.home
      );

      if (!Number.isFinite(scored) || !Number.isFinite(conceded)) {
        continue;
      }

      const venue = isHome ? stats.home : stats.away;

      stats.matches++;
      stats.goalsFor += scored;
      stats.goalsAgainst += conceded;

      venue.matches++;
      venue.goalsFor += scored;
      venue.goalsAgainst += conceded;

      if (scored > conceded) {
        stats.wins++;
        venue.wins++;
      } else if (scored === conceded) {
        stats.draws++;
        venue.draws++;
      } else {
        stats.losses++;
        venue.losses++;
      }

      if (conceded === 0) {
        stats.cleanSheets++;
      }

      if (scored === 0) {
        stats.failedToScore++;
      }

      if (scored + conceded >= 3) {
        stats.over25++;
      }

      if (scored > 0 && conceded > 0) {
        stats.bothScored++;
      }
    }

    const count = stats.matches;

    stats.points = stats.wins * 3 + stats.draws;

    stats.averagePoints = this.average(stats.points, count);
    stats.averageGoalsFor = this.average(stats.goalsFor, count);
    stats.averageGoalsAgainst = this.average(stats.goalsAgainst, count);
    stats.averageTotalGoals = this.average(
      stats.goalsFor + stats.goalsAgainst,
      count
    );

    stats.cleanSheetRate = this.percentage(stats.cleanSheets, count);
    stats.failedToScoreRate = this.percentage(stats.failedToScore, count);
    stats.over25Rate = this.percentage(stats.over25, count);
    stats.bothScoredRate = this.percentage(stats.bothScored, count);

    stats.home.averageGoalsFor = this.average(
      stats.home.goalsFor,
      stats.home.matches
    );
    stats.home.averageGoalsAgainst = this.average(
      stats.home.goalsAgainst,
      stats.home.matches
    );
    stats.away.averageGoalsFor = this.average(
      stats.away.goalsFor,
      stats.away.matches
    );
    stats.away.averageGoalsAgainst = this.average(
      stats.away.goalsAgainst,
      stats.away.matches
    );

    stats.sampleLabel = `${count} match(s) analysé(s)`;

    return stats;
  },

  // ✅ NOUVEAU Phase 1 — forme des 5 derniers matchs (V/N/D)
  // Exemple : ["V", "N", "V", "V", "D"] → "VNVVD"
  getFormString(data, teamId, length = 5) {
    const matches = this.getFinishedMatches(data);
    const forms = [];

    for (const match of matches) {
      const homeId = match.teams?.home?.id;
      const awayId = match.teams?.away?.id;

      const isHome = String(homeId) === String(teamId);
      const isAway = String(awayId) === String(teamId);

      if (!isHome && !isAway) continue;

      const scored = Number(
        isHome ? match.goals.home : match.goals.away
      );
      const conceded = Number(
        isHome ? match.goals.away : match.goals.home
      );

      if (!Number.isFinite(scored) || !Number.isFinite(conceded)) {
        continue;
      }

      if (scored > conceded) forms.push("V");
      else if (scored === conceded) forms.push("N");
      else forms.push("D");

      if (forms.length >= length) break;
    }

    return forms.join("");
  },

  // ✅ NOUVEAU Phase 1 — façade pour la carte dashboard
  // Renvoie un objet prêt à afficher, robuste aux cas vides.
  analyzeMatch(homeData, awayData, homeTeamId, awayTeamId) {
    const home = this.summarize(homeData, homeTeamId);
    const away = this.summarize(awayData, awayTeamId);

    return {
      home,
      away,
      homeTeamId,
      awayTeamId,
      homeForm: this.getFormString(homeData, homeTeamId),
      awayForm: this.getFormString(awayData, awayTeamId),
      confidence: this.computeConfidence(home, away),
      hasData: home.matches > 0 || away.matches > 0,
      generatedAt: new Date().toISOString()
    };
  },

  // ✅ NOUVEAU Phase 1 — heuristique simple (v1.1, sera affinée en Phase 2)
  // Renvoie 50-100 = clarté du différentiel. null = pas assez de données.
  computeConfidence(home, away) {
    if (!home.matches || !away.matches) return null;

    // Écart de points moyens (échelle 0-3)
    const homePoints = home.averagePoints ?? 0;
    const awayPoints = away.averagePoints ?? 0;
    const pointsDiff = Math.abs(homePoints - awayPoints);

    // Écart de forme normalisé (0-1)
    const homeForm =
      (home.wins * 3 + home.draws) / (home.matches * 3);
    const awayForm =
      (away.wins * 3 + away.draws) / (away.matches * 3);
    const formDiff = Math.abs(homeForm - awayForm);

    // Base 50 %, + jusqu'à 50 % selon l'écart
    const raw = 50 + (pointsDiff / 3) * 30 + formDiff * 20;

    return Math.round(Math.min(100, Math.max(50, raw)));
  },

  average(total, count) {
    if (!count) return null;
    return Number((total / count).toFixed(2));
  },

  percentage(value, total) {
    if (!total) return null;
    return Math.round((value / total) * 100);
  },

  format(value, suffix = "") {
    if (value === null || value === undefined) {
      return "—";
    }
    return `${value}${suffix}`;
  }

};

window.SPORTPULSE_ANALYSIS = AnalysisEngine;

console.log("SPORTPULSE AI — Moteur statistique v1.1 (Phase 1) chargé");