import joblib
import numpy as np

# Load model
model = joblib.load('models/ensemble_model.pkl')

print("=" * 60)
print("Testing Model Predictions")
print("=" * 60)

# Test 1: Healthy patient
print("\n1. HEALTHY PATIENT:")
print("   Age: 35, Gender: Male")
print("   Bilirubin: 0.8/0.2, ALP: 90, ALT: 25, AST: 30")
print("   Proteins: 7.0, Albumin: 4.2, A/G: 1.5")
print("   Alcohol: No, Smoking: No")
healthy = np.array([[35, 0, 0.8, 0.2, 90, 25, 30, 7.0, 4.2, 1.5, 0, 0]])
prob_healthy = model.predict_proba(healthy)[0][1]
print(f"   Prediction: {prob_healthy*100:.2f}% probability")
print(f"   Risk: {'Low' if prob_healthy < 0.3 else 'Moderate' if prob_healthy < 0.6 else 'High'}")

# Test 2: Sick patient
print("\n2. SICK PATIENT (High Risk):")
print("   Age: 65, Gender: Male")
print("   Bilirubin: 8.5/4.2, ALP: 650, ALT: 450, AST: 580")
print("   Proteins: 5.2, Albumin: 2.4, A/G: 0.7")
print("   Alcohol: Yes, Smoking: Yes")
sick = np.array([[65, 0, 8.5, 4.2, 650, 450, 580, 5.2, 2.4, 0.7, 1, 1]])
prob_sick = model.predict_proba(sick)[0][1]
print(f"   Prediction: {prob_sick*100:.2f}% probability")
print(f"   Risk: {'Low' if prob_sick < 0.3 else 'Moderate' if prob_sick < 0.6 else 'High'}")

# Test 3: Moderate risk
print("\n3. MODERATE RISK PATIENT:")
print("   Age: 55, Gender: Male")
print("   Bilirubin: 2.5/0.8, ALP: 250, ALT: 120, AST: 150")
print("   Proteins: 6.2, Albumin: 3.2, A/G: 1.0")
print("   Alcohol: Yes, Smoking: No")
moderate = np.array([[55, 0, 2.5, 0.8, 250, 120, 150, 6.2, 3.2, 1.0, 1, 0]])
prob_moderate = model.predict_proba(moderate)[0][1]
print(f"   Prediction: {prob_moderate*100:.2f}% probability")
print(f"   Risk: {'Low' if prob_moderate < 0.3 else 'Moderate' if prob_moderate < 0.6 else 'High'}")

print("\n" + "=" * 60)
print("Model is working correctly!" if prob_healthy < 0.3 and prob_sick > 0.6 else "Model may have issues!")
print("=" * 60)
