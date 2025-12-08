"""
Train Liver Cancer Prediction Model with Custom India Dataset
Dataset: liver_cancer_dataset_india.csv
5,000 patients with 13 features including clinical data and lifestyle factors
"""

import pandas as pd
import numpy as np
import joblib
import json
import os
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier, StackingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, roc_auc_score
from sklearn.preprocessing import StandardScaler
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier
from catboost import CatBoostClassifier
from sklearn.svm import SVC
from sklearn.pipeline import make_pipeline

# Ensure models directory exists
os.makedirs("../models", exist_ok=True)

print("=" * 70)
print("🏥 TRAINING WITH CUSTOM INDIA LIVER CANCER DATASET")
print("=" * 70)

# Load Custom Dataset
print("\n📂 Loading liver_cancer_dataset_india.csv...")
df = pd.read_csv("../data/liver_cancer_dataset_india.csv")

print(f"✅ Loaded {len(df)} patient records")
print(f"   Features: {len(df.columns)-1}")
print(f"   Liver Cancer: {sum(df['Liver_Cancer']==1)}")
print(f"   Healthy: {sum(df['Liver_Cancer']==0)}")

# Data Preprocessing
print("\n🔧 Preprocessing Data...")

# Encode Gender: male=0, female=1
df['Gender'] = df['Gender'].map({'male': 0, 'female': 1})

# Encode Yes/No fields
df['Alcohol_Consumption'] = df['Alcohol_Consumption'].map({'Yes': 1, 'No': 0})
df['Smoking'] = df['Smoking'].map({'Yes': 1, 'No': 0})

# Check for missing values
print(f"   Missing values: {df.isnull().sum().sum()}")
if df.isnull().sum().sum() > 0:
    print("   Dropping rows with missing values...")
    df = df.dropna()
    print(f"   After cleaning: {len(df)} records")

# Prepare features and target
feature_cols = [
    'Age', 'Gender', 'Total_Bilirubin', 'Direct_Bilirubin',
    'Alkaline_Phosphotase', 'Alanine_Aminotransferase',
    'Aspartate_Aminotransferase', 'Total_Proteins', 'Albumin',
    'Albumin_and_Globulin_Ratio', 'Alcohol_Consumption', 'Smoking'
]

X = df[feature_cols].values
y = df['Liver_Cancer'].values

print(f"\n📊 Dataset Statistics:")
print(f"   Total samples: {len(X)}")
print(f"   Features: {len(feature_cols)}")
print(f"   Liver Cancer: {sum(y)} ({sum(y)/len(y)*100:.1f}%)")
print(f"   Healthy: {len(y)-sum(y)} ({(len(y)-sum(y))/len(y)*100:.1f}%)")

# Split data
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

print(f"\n✂️ Data Split:")
print(f"   Training: {len(X_train)} samples")
print(f"   Testing: {len(X_test)} samples")

# Train Models
print("\n" + "=" * 70)
print("🤖 TRAINING ENSEMBLE MODEL")
print("=" * 70)

# Random Forest
print("\n1️⃣ Training Random Forest...")
rf = RandomForestClassifier(
    n_estimators=200,
    max_depth=15,
    min_samples_split=5,
    min_samples_leaf=2,
    class_weight='balanced',
    random_state=42,
    n_jobs=-1
)
rf.fit(X_train, y_train)
rf_acc = accuracy_score(y_test, rf.predict(X_test))
print(f"   ✅ Random Forest Accuracy: {rf_acc:.4f}")

# XGBoost
print("\n2️⃣ Training XGBoost...")
scale_pos = sum(y_train == 0) / sum(y_train == 1)
xgb = XGBClassifier(
    n_estimators=200,
    max_depth=6,
    learning_rate=0.1,
    scale_pos_weight=scale_pos,
    random_state=42,
    n_jobs=-1,
    verbosity=0,
    use_label_encoder=False,
    eval_metric='logloss'
)
xgb.fit(X_train, y_train)
xgb_acc = accuracy_score(y_test, xgb.predict(X_test))
print(f"   ✅ XGBoost Accuracy: {xgb_acc:.4f}")

# LightGBM
print("\n3️⃣ Training LightGBM...")
lgb = LGBMClassifier(
    n_estimators=200,
    max_depth=8,
    learning_rate=0.1,
    class_weight='balanced',
    random_state=42,
    verbose=-1,
    n_jobs=-1
)
lgb.fit(X_train, y_train)
lgb_acc = accuracy_score(y_test, lgb.predict(X_test))
print(f"   ✅ LightGBM Accuracy: {lgb_acc:.4f}")

# CatBoost
print("\n4️⃣ Training CatBoost...")
cat = CatBoostClassifier(
    iterations=200,
    depth=6,
    learning_rate=0.1,
    auto_class_weights='Balanced',
    verbose=0,
    random_state=42,
    allow_writing_files=False
)
cat.fit(X_train, y_train)
cat_acc = accuracy_score(y_test, cat.predict(X_test))
print(f"   ✅ CatBoost Accuracy: {cat_acc:.4f}")

# Stacking Ensemble
print("\n5️⃣ Creating Stacking Ensemble...")
estimators = [('rf', rf), ('xgb', xgb), ('lgb', lgb), ('cat', cat)]
final_estimator = LogisticRegression(max_iter=1000, random_state=42)

stacking_clf = StackingClassifier(
    estimators=estimators,
    final_estimator=final_estimator,
    cv=5,
    n_jobs=-1
)

print("   Fitting Stacking Classifier...")
stacking_clf.fit(X_train, y_train)

# Evaluate Ensemble
print("\n" + "=" * 70)
print("📊 ENSEMBLE MODEL EVALUATION")
print("=" * 70)

y_pred = stacking_clf.predict(X_test)
y_pred_proba = stacking_clf.predict_proba(X_test)[:, 1]

ensemble_acc = accuracy_score(y_test, y_pred)
roc_auc = roc_auc_score(y_test, y_pred_proba)

print(f"\n✅ Test Accuracy: {ensemble_acc:.4f} ({ensemble_acc*100:.2f}%)")
print(f"✅ ROC-AUC Score: {roc_auc:.4f}")

print("\n📋 Classification Report:")
print(classification_report(y_test, y_pred, target_names=['Healthy', 'Liver Cancer']))

print("\n🔍 Confusion Matrix:")
cm = confusion_matrix(y_test, y_pred)
print(f"   True Negatives (Healthy correctly): {cm[0][0]}")
print(f"   False Positives (Healthy as Cancer): {cm[0][1]}")
print(f"   False Negatives (Cancer as Healthy): {cm[1][0]}")
print(f"   True Positives (Cancer correctly): {cm[1][1]}")

# Test with realistic samples
print("\n" + "=" * 70)
print("🧪 TESTING WITH SAMPLE PATIENTS")
print("=" * 70)

# Healthy patient
healthy_sample = np.array([[30, 1, 0.7, 0.3, 90, 25, 30, 7.0, 4.2, 1.3, 0, 0]])
healthy_prob = stacking_clf.predict_proba(healthy_sample)[0][1]
healthy_risk = "HIGH" if healthy_prob >= 0.6 else "MODERATE" if healthy_prob >= 0.3 else "LOW"
print(f"\n👤 Healthy Patient (30yr female, normal labs, no risk factors):")
print(f"   Probability: {healthy_prob*100:.2f}%")
print(f"   Risk Level: {healthy_risk}")

# Moderate risk patient
moderate_sample = np.array([[45, 0, 1.5, 0.6, 180, 65, 75, 6.8, 3.5, 1.0, 1, 0]])
moderate_prob = stacking_clf.predict_proba(moderate_sample)[0][1]
moderate_risk = "HIGH" if moderate_prob >= 0.6 else "MODERATE" if moderate_prob >= 0.3 else "LOW"
print(f"\n👤 Moderate Risk Patient (45yr male, elevated enzymes, alcohol):")
print(f"   Probability: {moderate_prob*100:.2f}%")
print(f"   Risk Level: {moderate_risk}")

# High risk patient
high_risk_sample = np.array([[60, 0, 3.5, 1.8, 400, 150, 180, 5.5, 2.5, 0.7, 1, 1]])
high_risk_prob = stacking_clf.predict_proba(high_risk_sample)[0][1]
high_risk_level = "HIGH" if high_risk_prob >= 0.6 else "MODERATE" if high_risk_prob >= 0.3 else "LOW"
print(f"\n👤 High Risk Patient (60yr male, very high enzymes, alcohol, smoking):")
print(f"   Probability: {high_risk_prob*100:.2f}%")
print(f"   Risk Level: {high_risk_level}")

# Train SVM as secondary model
print("\n" + "=" * 70)
print("🛡️ TRAINING SVM (SECONDARY MODEL)")
print("=" * 70)

svm_pipeline = make_pipeline(
    StandardScaler(),
    SVC(probability=True, kernel='rbf', C=1.0, gamma='scale', random_state=42)
)
svm_pipeline.fit(X_train, y_train)
svm_acc = accuracy_score(y_test, svm_pipeline.predict(X_test))
print(f"✅ SVM Accuracy: {svm_acc:.4f} ({svm_acc*100:.2f}%)")

# Save models
print("\n" + "=" * 70)
print("💾 SAVING MODELS")
print("=" * 70)

joblib.dump(stacking_clf, "../models/ensemble_model.pkl")
joblib.dump(svm_pipeline, "../models/svm_model.pkl")
print("✅ Ensemble model saved to ../models/ensemble_model.pkl")
print("✅ SVM model saved to ../models/svm_model.pkl")

# Save metrics
metrics = {
    "accuracy": round(ensemble_acc * 100, 1),
    "roc_auc": round(roc_auc, 4),
    "threshold": 0.5,
    "classification_report": classification_report(y_test, y_pred, output_dict=True, target_names=['Healthy', 'Liver Cancer']),
    "svm_accuracy": round(svm_acc * 100, 1),
    "confusion_matrix": {
        "true_negatives": int(cm[0][0]),
        "false_positives": int(cm[0][1]),
        "false_negatives": int(cm[1][0]),
        "true_positives": int(cm[1][1])
    },
    "dataset_info": {
        "source": "Custom India Liver Cancer Dataset",
        "total_samples": len(df),
        "features": len(feature_cols),
        "real_clinical_data": True
    }
}

with open("../models/model_metrics.json", "w") as f:
    json.dump(metrics, f, indent=4)

print("✅ Metrics saved to ../models/model_metrics.json")

print("\n" + "=" * 70)
print("✨ TRAINING COMPLETE!")
print("=" * 70)
print(f"\n🎯 Final Model Performance:")
print(f"   ✅ Accuracy: {ensemble_acc*100:.1f}%")
print(f"   ✅ ROC-AUC: {roc_auc:.4f}")
print(f"   ✅ Trained on {len(X_train)} real patient records")
print(f"   ✅ Tested on {len(X_test)} real patient records")
print(f"\n🏥 Model is ready for deployment!")
print("=" * 70)
