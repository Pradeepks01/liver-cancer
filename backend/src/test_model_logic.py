"""
Test Model Predictions - Verify it's not just using Alcohol/Smoking
"""

import joblib
import numpy as np

# Load model
model = joblib.load('../models/ensemble_model.pkl')

print("=" * 70)
print("TESTING MODEL PREDICTIONS")
print("=" * 70)

# Test 1: Healthy patient, NO alcohol, NO smoking
print("\n🧪 TEST 1: Healthy Patient (No Alcohol, No Smoking)")
print("-" * 70)
healthy_no_risk = np.array([[
    30,    # Age
    1,     # Gender (Female)
    0.7,   # Total Bilirubin (normal)
    0.3,   # Direct Bilirubin (normal)
    90,    # Alkaline Phosphotase (normal)
    25,    # ALT (normal)
    30,    # AST (normal)
    7.0,   # Total Proteins (normal)
    4.2,   # Albumin (normal)
    1.3,   # A/G Ratio (normal)
    0,     # Alcohol: NO
    0      # Smoking: NO
]])
prob1 = model.predict_proba(healthy_no_risk)[0][1] * 100
print(f"Clinical Values: ALL NORMAL")
print(f"Alcohol: NO | Smoking: NO")
print(f"Prediction: {prob1:.2f}% cancer risk")
print(f"Expected: LOW (should be <30%)")

# Test 2: Healthy patient, YES alcohol, YES smoking
print("\n🧪 TEST 2: Healthy Patient (YES Alcohol, YES Smoking)")
print("-" * 70)
healthy_with_risk = np.array([[
    30,    # Age
    1,     # Gender (Female)
    0.7,   # Total Bilirubin (NORMAL)
    0.3,   # Direct Bilirubin (NORMAL)
    90,    # Alkaline Phosphotase (NORMAL)
    25,    # ALT (NORMAL)
    30,    # AST (NORMAL)
    7.0,   # Total Proteins (NORMAL)
    4.2,   # Albumin (NORMAL)
    1.3,   # A/G Ratio (NORMAL)
    1,     # Alcohol: YES
    1      # Smoking: YES
]])
prob2 = model.predict_proba(healthy_with_risk)[0][1] * 100
print(f"Clinical Values: ALL NORMAL")
print(f"Alcohol: YES | Smoking: YES")
print(f"Prediction: {prob2:.2f}% cancer risk")
print(f"Expected: Still LOW (normal liver function)")

# Test 3: Sick patient, NO alcohol, NO smoking
print("\n🧪 TEST 3: Sick Patient (No Alcohol, No Smoking)")
print("-" * 70)
sick_no_risk = np.array([[
    60,    # Age (older)
    0,     # Gender (Male)
    3.5,   # Total Bilirubin (HIGH - liver damage)
    1.8,   # Direct Bilirubin (HIGH - liver damage)
    400,   # Alkaline Phosphotase (VERY HIGH - liver damage)
    150,   # ALT (VERY HIGH - liver damage)
    180,   # AST (VERY HIGH - liver damage)
    5.5,   # Total Proteins (LOW - liver dysfunction)
    2.5,   # Albumin (LOW - liver dysfunction)
    0.7,   # A/G Ratio (LOW - liver dysfunction)
    0,     # Alcohol: NO
    0      # Smoking: NO
]])
prob3 = model.predict_proba(sick_no_risk)[0][1] * 100
print(f"Clinical Values: VERY ABNORMAL (liver damage)")
print(f"Alcohol: NO | Smoking: NO")
print(f"Prediction: {prob3:.2f}% cancer risk")
print(f"Expected: HIGH (should be >60% due to liver damage)")

# Test 4: Sick patient, YES alcohol, YES smoking
print("\n🧪 TEST 4: Sick Patient (YES Alcohol, YES Smoking)")
print("-" * 70)
sick_with_risk = np.array([[
    60,    # Age (older)
    0,     # Gender (Male)
    3.5,   # Total Bilirubin (HIGH)
    1.8,   # Direct Bilirubin (HIGH)
    400,   # Alkaline Phosphotase (VERY HIGH)
    150,   # ALT (VERY HIGH)
    180,   # AST (VERY HIGH)
    5.5,   # Total Proteins (LOW)
    2.5,   # Albumin (LOW)
    0.7,   # A/G Ratio (LOW)
    1,     # Alcohol: YES
    1      # Smoking: YES
]])
prob4 = model.predict_proba(sick_with_risk)[0][1] * 100
print(f"Clinical Values: VERY ABNORMAL (liver damage)")
print(f"Alcohol: YES | Smoking: YES")
print(f"Prediction: {prob4:.2f}% cancer risk")
print(f"Expected: VERY HIGH (should be >80%)")

# Summary
print("\n" + "=" * 70)
print("📊 SUMMARY")
print("=" * 70)

print(f"\nTest 1 (Healthy, No Risk):     {prob1:.2f}%")
print(f"Test 2 (Healthy, With Risk):   {prob2:.2f}%")
print(f"Test 3 (Sick, No Risk):        {prob3:.2f}%")
print(f"Test 4 (Sick, With Risk):      {prob4:.2f}%")

print("\n" + "=" * 70)
print("🔍 ANALYSIS")
print("=" * 70)

# Check if model is working correctly
difference_healthy = abs(prob2 - prob1)
difference_sick = abs(prob4 - prob3)

print(f"\nImpact of Alcohol/Smoking on HEALTHY patient:")
print(f"  Change: {difference_healthy:.2f}% (from {prob1:.2f}% to {prob2:.2f}%)")

print(f"\nImpact of Alcohol/Smoking on SICK patient:")
print(f"  Change: {difference_sick:.2f}% (from {prob3:.2f}% to {prob4:.2f}%)")

print(f"\nImpact of LIVER DAMAGE (comparing Test 1 vs Test 3):")
print(f"  Change: {abs(prob3 - prob1):.2f}% (from {prob1:.2f}% to {prob3:.2f}%)")

print("\n" + "=" * 70)
print("✅ VERDICT")
print("=" * 70)

if prob3 > 60:  # Sick without alcohol/smoking should still be high
    print("\n✅ MODEL IS WORKING CORRECTLY!")
    print("   - Liver damage indicators (enzymes, bilirubin) are the main factors")
    print("   - Alcohol/Smoking add some risk but are NOT the only factors")
    print("   - Model correctly identifies liver disease from blood tests")
else:
    print("\n⚠️ MODEL MAY BE OVER-RELYING ON ALCOHOL/SMOKING!")
    print("   - Should predict high risk based on liver damage alone")
    print("   - May need retraining with better feature importance")

if difference_healthy < 20:  # Alcohol/smoking shouldn't change healthy patient much
    print("\n✅ Alcohol/Smoking have appropriate impact on healthy patients")
else:
    print("\n⚠️ Alcohol/Smoking may have too much weight")

print("\n" + "=" * 70)
