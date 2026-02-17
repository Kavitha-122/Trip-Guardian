import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
import json

# --- 1. Data Simulation ---
print("Generating synthetic ride data...")
np.random.seed(42)
n_samples = 10000

# Features
price_per_km = np.random.uniform(10, 50, n_samples)
eta_min = np.random.uniform(2, 20, n_samples)
is_raining = np.random.choice([0, 1], n_samples, p=[0.8, 0.2])

# Target Variable (Acceptance) simulation
# LogOdds = Intercept - 0.15*Price - 0.05*ETA - 0.2*Rain
intercept = 2.5
w_price = -0.15
w_eta = -0.05
w_rain = -0.2

log_odds = intercept + (w_price * price_per_km) + (w_eta * eta_min) + (w_rain * is_raining)
probabilities = 1 / (1 + np.exp(-log_odds))
# Add some noise
is_accepted = np.random.binomial(1, probabilities)

df = pd.DataFrame({
    'price_per_km': price_per_km,
    'eta_min': eta_min,
    'is_raining': is_raining,
    'is_accepted': is_accepted
})

print(f"Dataset created. Acceptance Rate: {df['is_accepted'].mean():.2%}")

# --- 2. Model Training ---
X = df[['price_per_km', 'eta_min', 'is_raining']]
y = df['is_accepted']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

print("\nTraining Logistic Regression...")
model = LogisticRegression()
model.fit(X_train, y_train)

# --- 3. Evaluation ---
y_pred = model.predict(X_test)
print("\nModel Evaluation:")
print(classification_report(y_test, y_pred))

# --- 4. Export Coefficients ---
coefficients = {
    'intercept': model.intercept_[0],
    'w_price_per_km': model.coef_[0][0],
    'w_eta': model.coef_[0][1],
    'w_rain': model.coef_[0][2]
}

print("\nLearned Coefficients (Copy these to mlModel.js):")
print(json.dumps(coefficients, indent=2))

# Save for later
df.to_csv('historical_ride_data.csv', index=False)
print("\nData saved to historical_ride_data.csv")
