// ML Model Inference Engine
// Logic: Logistic Regression Scoring
// P(Accept) = 1 / (1 + exp(-(W0 + W1*Price + W2*WaitTime + W3*Traffic)))

// Mock Coefficients (Learned from Offline Training)
const MODEL_WEIGHTS = {
    intercept: 2.5,
    w_price_per_km: -0.05,  // Tuned: Riders significantly less sensitive to price
    w_eta: -0.05,
    w_rain: 0.5             // Tuned: Rain INCREASES acceptance probability (desperation)
};

export const mlModel = {
    /**
     * Predict acceptance probability
     * @param {object} features { pricePerKm, eta_min, is_raining }
     * @returns {number} Probability (0.0 to 1.0)
     */
    predictAcceptance: (features) => {
        const { pricePerKm, eta_min, is_raining } = features;

        const logOdds =
            MODEL_WEIGHTS.intercept +
            (MODEL_WEIGHTS.w_price_per_km * pricePerKm) +
            (MODEL_WEIGHTS.w_eta * eta_min) +
            (MODEL_WEIGHTS.w_rain * (is_raining ? 1 : 0));

        const probability = 1 / (1 + Math.exp(-logOdds));

        return parseFloat(probability.toFixed(4));
    }
};
