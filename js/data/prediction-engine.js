
/* ==========================================
   SPORTPULSE AI — PREDICTION ENGINE
   Modèle Poisson amélioré
   Pondération domicile / extérieur
   Correction des petits échantillons
   Indice de qualité des données
   Version 1.1
========================================== */

const PredictionEngine = {

  MAX_GOALS: 7,
  MIN_MATCHES: 3,

  // ==========================================
  // OUTILS DE CALCUL
  // ==========================================

  average(values) {
    const valid = values.filter(
      value => Number.isFinite(value) && value >= 0
    );

    if (!valid.length) return null;

    return valid.reduce((sum, value) => sum + value, 0)
      / valid.length;
  },

  clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  },

  round(value, decimals = 2) {
    return Number(value.toFixed(decimals));
  },

  // ==========================================
  // STATISTIQUES DOMICILE / EXTÉRIEUR
  // ==========================================

  getTeamRates(stats, venue) {
    if (!stats || !Number.isFinite(Number(stats.matches))) {
      return null;
    }

    const overallScored = Number(stats.averageGoalsFor);
    const overallConceded = Number(stats.averageGoalsAgainst);

    const hasOverall =
      Number.isFinite(overallScored) &&
      Number.isFinite(overallConceded);

    const venueStats = stats[venue];

    const venueScored = Number(venueStats?.averageGoalsFor);
    const venueConceded = Number(venueStats?.averageGoalsAgainst);
    const venueMatches = Number(venueStats?.matches || 0);

    const hasVenue =
      venueMatches >= 2 &&
      Number.isFinite(venueScored) &&
      Number.isFinite(venueConceded);

    if (hasVenue && hasOverall) {

      // Plus l'échantillon domicile/extérieur est grand,
      // plus il influence l'estimation.
      const venueWeight = this.clamp(
        venueMatches / (venueMatches + 3),
        0.35,
        0.65
      );

      const overallWeight = 1 - venueWeight;

      return {
        scored:
          venueScored * venueWeight +
          overallScored * overallWeight,

        conceded:
          venueConceded * venueWeight +
          overallConceded * overallWeight,

        sample: venueMatches,
        source: "mixed",
        venueWeight: this.round(venueWeight, 2)
      };
    }

    if (hasVenue) {
      return {
        scored: venueScored,
        conceded: venueConceded,
        sample: venueMatches,
        source: venue,
        venueWeight: 1
      };
    }

    if (hasOverall) {
      return {
        scored: overallScored,
        conceded: overallConceded,
        sample: Number(stats.matches),
        source: "overall",
        venueWeight: 0
      };
    }

    return null;
  },

  // ==========================================
  // LOI DE POISSON
  // ==========================================

  poisson(lambda, goals) {
    if (!Number.isFinite(lambda) || lambda < 0) {
      return 0;
    }

    let factorial = 1;

    for (let i = 2; i <= goals; i++) {
      factorial *= i;
    }

    return (
      Math.exp(-lambda) *
      Math.pow(lambda, goals) /
      factorial
    );
  },

  // ==========================================
  // MATRICE DES SCORES
  // ==========================================

  buildScoreMatrix(homeLambda, awayLambda) {
    const matrix = [];
    let total = 0;

    for (
      let homeGoals = 0;
      homeGoals <= this.MAX_GOALS;
      homeGoals++
    ) {
      for (
        let awayGoals = 0;
        awayGoals <= this.MAX_GOALS;
        awayGoals++
      ) {
        const probability =
          this.poisson(homeLambda, homeGoals) *
          this.poisson(awayLambda, awayGoals);

        matrix.push({
          homeGoals,
          awayGoals,
          probability
        });

        total += probability;
      }
    }

    // Normalisation de la matrice.
    if (total > 0) {
      matrix.forEach(score => {
        score.probability /= total;
      });
    }

    return matrix;
  },

  // ==========================================
  // QUALITÉ DES DONNÉES
  // ==========================================

  getConfidence(homeStats, awayStats, homeRates, awayRates) {
    const homeMatches = Number(homeStats.matches || 0);
    const awayMatches = Number(awayStats.matches || 0);

    const minimum = Math.min(homeMatches, awayMatches);

    const venueMinimum = Math.min(
      homeRates.sample,
      awayRates.sample
    );

    if (minimum < this.MIN_MATCHES) {
      return {
        level: "insuffisant",
        score: 0,
        message: "Au moins trois matchs terminés par équipe sont nécessaires."
      };
    }

    // Cet indice mesure la disponibilité des données,
    // pas la probabilité qu'un pronostic soit correct.
    let score = 25;

    score += Math.min(minimum, 10) * 5;

    score += Math.min(venueMinimum, 5) * 2;

    if (
      homeRates.source === "mixed" &&
      awayRates.source === "mixed"
    ) {
      score += 3;
    }

    score = this.clamp(score, 0, 85);

    let level = "limitée";

    if (score >= 70) {
      level = "bonne";
    } else if (score >= 50) {
      level = "modérée";
    }

    return {
      level,
      score,
      message:
        "Indice de qualité des données uniquement. " +
        "Il ne représente pas une garantie de réussite."
    };
  },

  // ==========================================
  // CALCUL DES PROBABILITÉS
  // ==========================================

  calculateProbabilities(matrix) {
    let homeWin = 0;
    let draw = 0;
    let awayWin = 0;
    let over15 = 0;
    let over25 = 0;
    let under25 = 0;
    let bothTeamsScore = 0;

    for (const score of matrix) {
      const home = score.homeGoals;
      const away = score.awayGoals;
      const probability = score.probability;

      if (home > away) {
        homeWin += probability;
      } else if (home === away) {
        draw += probability;
      } else {
        awayWin += probability;
      }

      if (home + away >= 2) {
        over15 += probability;
      }

      if (home + away >= 3) {
        over25 += probability;
      }

      if (home + away <= 2) {
        under25 += probability;
      }

      if (home > 0 && away > 0) {
        bothTeamsScore += probability;
      }
    }

    const percent = value =>
      this.round(value * 100, 1);

    return {
      homeWin: percent(homeWin),
      draw: percent(draw),
      awayWin: percent(awayWin),
      over15: percent(over15),
      over25: percent(over25),
      under25: percent(under25),
      bothTeamsScore: percent(bothTeamsScore),
      atLeastOneCleanSheet: percent(1 - bothTeamsScore)
    };
  },

  // ==========================================
  // SCORES LES PLUS PROBABLES
  // ==========================================

  getMostLikelyScores(matrix) {
    return [...matrix]
      .sort((a, b) => b.probability - a.probability)
      .slice(0, 5)
      .map(score => ({
        score: `${score.homeGoals}-${score.awayGoals}`,
        probability: this.round(
          score.probability * 100,
          1
        )
      }));
  },

  // ==========================================
  // ISSUE LA PLUS PROBABLE
  // ==========================================

  getMostLikelyOutcome(probabilities) {
    const outcomes = [
      {
        key: "homeWin",
        label: "Victoire domicile",
        probability: probabilities.homeWin
      },
      {
        key: "draw",
        label: "Match nul",
        probability: probabilities.draw
      },
      {
        key: "awayWin",
        label: "Victoire extérieur",
        probability: probabilities.awayWin
      }
    ];

    return outcomes.sort(
      (a, b) => b.probability - a.probability
    )[0];
  },

  // ==========================================
  // FONCTION PRINCIPALE
  // ==========================================

  predict(homeStats, awayStats) {

    if (!homeStats || !awayStats) {
      return {
        available: false,
        reason: "Statistiques des deux équipes manquantes."
      };
    }

    const homeMatches = Number(homeStats.matches || 0);
    const awayMatches = Number(awayStats.matches || 0);

    if (
      homeMatches < this.MIN_MATCHES ||
      awayMatches < this.MIN_MATCHES
    ) {
      return {
        available: false,
        reason:
          "Au moins trois matchs terminés par équipe sont nécessaires.",
        homeMatches,
        awayMatches
      };
    }

    const homeRates = this.getTeamRates(
      homeStats,
      "home"
    );

    const awayRates = this.getTeamRates(
      awayStats,
      "away"
    );

    if (!homeRates || !awayRates) {
      return {
        available: false,
        reason:
          "Données offensives ou défensives insuffisantes.",
        homeMatches,
        awayMatches
      };
    }

    // ==========================================
    // BUTS ATTENDUS
    // ==========================================

    // Attaque domicile contre défense extérieure.
    const rawHomeGoals =
      (homeRates.scored + awayRates.conceded) / 2;

    // Attaque extérieure contre défense domicile.
    const rawAwayGoals =
      (awayRates.scored + homeRates.conceded) / 2;

    // Avantage domicile modéré.
    const HOME_ADVANTAGE = 1.08;

    const expectedHomeGoals = this.clamp(
      rawHomeGoals * HOME_ADVANTAGE,
      0.15,
      4.5
    );

    const expectedAwayGoals = this.clamp(
      rawAwayGoals,
      0.15,
      4.5
    );

    // ==========================================
    // MATRICE ET PROBABILITÉS
    // ==========================================

    const matrix = this.buildScoreMatrix(
      expectedHomeGoals,
      expectedAwayGoals
    );

    const probabilities =
      this.calculateProbabilities(matrix);

    const topScores =
      this.getMostLikelyScores(matrix);

    const mostLikelyOutcome =
      this.getMostLikelyOutcome(probabilities);

    const confidence = this.getConfidence(
      homeStats,
      awayStats,
      homeRates,
      awayRates
    );

    // ==========================================
    // RÉSULTAT
    // ==========================================

    return {
      available: true,

      model: "Poisson",
      version: "1.1",

      expectedGoals: {
        home: this.round(expectedHomeGoals, 2),
        away: this.round(expectedAwayGoals, 2)
      },

      probabilities,

      mostLikelyOutcome,

      mostLikelyScores: topScores,

      confidence,

      data: {
        homeMatches,
        awayMatches,

        homeVenueMatches: homeRates.sample,
        awayVenueMatches: awayRates.sample,

        homeSource: homeRates.source,
        awaySource: awayRates.source,

        homeVenueWeight: homeRates.venueWeight,
        awayVenueWeight: awayRates.venueWeight
      },

      warning:
        "Estimation statistique indicative. " +
        "Les probabilités ne garantissent aucun résultat. " +
        "Ce modèle ne constitue pas un conseil de pari."
    };
  }
};

window.SPORTPULSE_PREDICTION = PredictionEngine;

console.log(
  "SPORTPULSE AI — Moteur prédictif v1.1 chargé"
);
