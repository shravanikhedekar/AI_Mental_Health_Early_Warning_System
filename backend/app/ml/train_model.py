import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score
import joblib
import os

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'mental_health_model.pkl')
SCALER_PATH = os.path.join(os.path.dirname(__file__), 'scaler.pkl')

def generate_training_data(n_samples=2000):
    """Generate synthetic mental health training data"""
    np.random.seed(42)

    # Features: anxiety_score, depression_score, stress_score, sleep_hours, energy_level
    data = []
    labels = []

    for _ in range(n_samples):
        anxiety = np.random.uniform(0, 21)
        depression = np.random.uniform(0, 27)
        stress = np.random.uniform(0, 40)
        sleep = np.random.uniform(3, 10)
        energy = np.random.uniform(1, 10)

        # Risk calculation logic
        total = (anxiety / 21 + depression / 27 + stress / 40) / 3 * 100

        if total < 30 and sleep >= 6 and energy >= 5:
            risk = 0  # low
        elif total < 60 or (sleep < 6 and total < 70):
            risk = 1  # moderate
        else:
            risk = 2  # high

        # Add some noise
        if np.random.random() < 0.05:
            risk = np.random.choice([0, 1, 2])

        data.append([anxiety, depression, stress, sleep, energy])
        labels.append(risk)

    return np.array(data), np.array(labels)

def train_and_save_model():
    """Train model if not already saved"""
    if os.path.exists(MODEL_PATH):
        return

    print("Training mental health prediction model...")
    X, y = generate_training_data(3000)

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    model = GradientBoostingClassifier(
        n_estimators=150,
        learning_rate=0.1,
        max_depth=4,
        random_state=42
    )
    model.fit(X_train_scaled, y_train)

    y_pred = model.predict(X_test_scaled)
    acc = accuracy_score(y_test, y_pred)
    print(f"Model accuracy: {acc:.4f}")

    joblib.dump(model, MODEL_PATH)
    joblib.dump(scaler, SCALER_PATH)
    print("Model saved successfully.")

def predict_risk(anxiety_score, depression_score, stress_score, sleep_hours=7, energy_level=5):
    """Predict mental health risk level"""
    try:
        if not os.path.exists(MODEL_PATH):
            train_and_save_model()

        model = joblib.load(MODEL_PATH)
        scaler = joblib.load(SCALER_PATH)

        features = np.array([[anxiety_score, depression_score, stress_score, sleep_hours, energy_level]])
        features_scaled = scaler.transform(features)

        prediction = model.predict(features_scaled)[0]
        probabilities = model.predict_proba(features_scaled)[0]

        risk_map = {0: 'low', 1: 'moderate', 2: 'high'}
        risk_level = risk_map[prediction]
        confidence = float(probabilities[prediction])

        return risk_level, confidence
    except Exception as e:
        print(f"Prediction error: {e}")
        # Fallback rule-based prediction
        total = (anxiety_score / 21 + depression_score / 27 + stress_score / 40) / 3 * 100
        if total < 30:
            return 'low', 0.85
        elif total < 60:
            return 'moderate', 0.75
        else:
            return 'high', 0.80
