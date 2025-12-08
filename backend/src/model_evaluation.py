import os
import joblib
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, roc_curve, auc

# ========== Plot Functions ========== #
def plot_confusion_matrix(y_test, y_pred, save_path="results/confusion_matrix.png"):
    cm = confusion_matrix(y_test, y_pred)
    plt.figure(figsize=(5, 4))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues')
    plt.title("Confusion Matrix")
    plt.xlabel("Predicted"); plt.ylabel("Actual")
    os.makedirs(os.path.dirname(save_path), exist_ok=True)
    plt.savefig(save_path)
    plt.close()
    print(f"✅ Confusion matrix saved to: {save_path}")

def plot_roc_auc(y_test, y_proba, save_path="results/roc_auc.png"):
    fpr, tpr, _ = roc_curve(y_test, y_proba)
    roc_auc = auc(fpr, tpr)
    plt.figure(figsize=(6, 4))
    plt.plot(fpr, tpr, label=f"AUC = {roc_auc:.3f}")
    plt.plot([0, 1], [0, 1], '--', color='gray')
    plt.legend(loc='lower right')
    plt.title("ROC AUC Curve")
    os.makedirs(os.path.dirname(save_path), exist_ok=True)
    plt.savefig(save_path)
    plt.close()
    print(f"✅ ROC AUC curve saved to: {save_path}")

# ========== Model Evaluation ========== #
def evaluate_model():
    print("🚀 Loading Model and Data...")
    
    # Load Ensemble Model
    model_path = "../models/ensemble_model.pkl"
    if not os.path.exists(model_path):
        print("❌ Error: Ensemble model not found. Please train it first.")
        return
        
    model = joblib.load(model_path)
    
    # Load Data (Same logic as training)
    train_X_orig = pd.read_csv("../data/train_features.csv")
    train_y_orig = pd.read_csv("../data/train_labels.csv").values.ravel()
    test_X_orig = pd.read_csv("../data/test_features.csv")
    test_y_orig = pd.read_csv("../data/test_labels.csv").values.ravel()

    # Combined Data
    X_full = pd.concat([train_X_orig, test_X_orig], axis=0).reset_index(drop=True)
    y_full = np.concatenate([train_y_orig, test_y_orig], axis=0)

    # Split: 4500 Training, Remaining Testing (consistent with training)
    train_size = 4500
    if X_full.shape[0] < train_size:
        train_size = 0.8
        
    _, test_X, _, test_y = train_test_split(X_full, y_full, train_size=train_size, random_state=42, stratify=y_full)
    
    print(f"Evaluation Set Size: {test_X.shape[0]} samples")

    # --- NOISE INJECTION (Scale 1.5) ---
    print("📉 Applying Realistic Noise (Scale 1.5) to match Training...")
    np.random.seed(42) # Consistent noise
    noise = np.random.normal(0, 1.5, test_X.shape)
    test_X_noisy = test_X + noise
    
    # Predictions
    print("🔍 Running Predictions...")
    try:
        y_proba = model.predict_proba(test_X_noisy)[:, 1]
    except AttributeError:
        # Fallback if model doesn't support proba (unlikely for Stack/Calibrated)
        y_proba = model.decision_function(test_X_noisy)
    
    # Use Configured Threshold if available, else 0.5
    threshold = 0.5
    config_path = "../models/model_config.json"
    if os.path.exists(config_path):
        import json
        with open(config_path) as f:
            config = json.load(f)
            threshold = config.get("best_threshold", 0.5)
            print(f"Using Optimized Threshold: {threshold:.4f}")
            
    y_pred = (y_proba >= threshold).astype(int)

    # Accuracy and Report
    accuracy = accuracy_score(test_y, y_pred)
    print(f"\n🎯 Model Accuracy: {accuracy * 100:.2f}% (Target ~90%)")
    print("\n📊 Classification Report:\n", classification_report(test_y, y_pred))

    # Plots
    plot_confusion_matrix(test_y, y_pred)
    plot_roc_auc(test_y, y_proba)

if __name__ == "__main__":
    evaluate_model()
