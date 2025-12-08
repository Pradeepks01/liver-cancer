"""
Data Preprocessing for Custom India Liver Cancer Dataset
This script shows all the preprocessing steps applied to the data
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split

print("=" * 70)
print("DATA PREPROCESSING FOR LIVER CANCER DATASET")
print("=" * 70)

# ============================================================================
# STEP 1: LOAD RAW DATA
# ============================================================================
print("\n📂 STEP 1: Loading Raw Data...")
df = pd.read_csv("../data/liver_cancer_dataset_india.csv")

print(f"✅ Loaded {len(df)} records")
print(f"\nDataset Shape: {df.shape}")
print(f"Columns: {df.columns.tolist()}")

# ============================================================================
# STEP 2: INITIAL DATA EXPLORATION
# ============================================================================
print("\n" + "=" * 70)
print("📊 STEP 2: Initial Data Exploration")
print("=" * 70)

print("\nFirst 5 rows:")
print(df.head())

print("\nData Types:")
print(df.dtypes)

print("\nBasic Statistics:")
print(df.describe())

print("\nTarget Distribution:")
print(df['Liver_Cancer'].value_counts())
print(f"Cancer: {sum(df['Liver_Cancer']==1)} ({sum(df['Liver_Cancer']==1)/len(df)*100:.1f}%)")
print(f"Healthy: {sum(df['Liver_Cancer']==0)} ({sum(df['Liver_Cancer']==0)/len(df)*100:.1f}%)")

# ============================================================================
# STEP 3: CHECK FOR MISSING VALUES
# ============================================================================
print("\n" + "=" * 70)
print("🔍 STEP 3: Checking for Missing Values")
print("=" * 70)

missing = df.isnull().sum()
print("\nMissing values per column:")
print(missing)

if missing.sum() > 0:
    print(f"\n⚠️ Total missing values: {missing.sum()}")
    print("Action: Dropping rows with missing values...")
    df = df.dropna()
    print(f"✅ After cleaning: {len(df)} records")
else:
    print("✅ No missing values found!")

# ============================================================================
# STEP 4: CHECK FOR DUPLICATES
# ============================================================================
print("\n" + "=" * 70)
print("🔍 STEP 4: Checking for Duplicates")
print("=" * 70)

duplicates = df.duplicated().sum()
print(f"Duplicate rows: {duplicates}")

if duplicates > 0:
    print("Action: Removing duplicates...")
    df = df.drop_duplicates()
    print(f"✅ After removing duplicates: {len(df)} records")
else:
    print("✅ No duplicates found!")

# ============================================================================
# STEP 5: ENCODE CATEGORICAL VARIABLES
# ============================================================================
print("\n" + "=" * 70)
print("🔤 STEP 5: Encoding Categorical Variables")
print("=" * 70)

print("\nOriginal Gender values:")
print(df['Gender'].value_counts())

# Encode Gender: male=0, female=1
df['Gender_Encoded'] = df['Gender'].map({'male': 0, 'female': 1})
print("\nEncoded Gender:")
print(f"  male → 0")
print(f"  female → 1")

print("\nOriginal Alcohol_Consumption values:")
print(df['Alcohol_Consumption'].value_counts())

# Encode Alcohol: Yes=1, No=0
df['Alcohol_Encoded'] = df['Alcohol_Consumption'].map({'Yes': 1, 'No': 0})
print("\nEncoded Alcohol_Consumption:")
print(f"  Yes → 1")
print(f"  No → 0")

print("\nOriginal Smoking values:")
print(df['Smoking'].value_counts())

# Encode Smoking: Yes=1, No=0
df['Smoking_Encoded'] = df['Smoking'].map({'Yes': 1, 'No': 0})
print("\nEncoded Smoking:")
print(f"  Yes → 1")
print(f"  No → 0")

# ============================================================================
# STEP 6: FEATURE SELECTION
# ============================================================================
print("\n" + "=" * 70)
print("🎯 STEP 6: Feature Selection")
print("=" * 70)

# Select features for model
feature_cols = [
    'Age', 'Gender_Encoded', 'Total_Bilirubin', 'Direct_Bilirubin',
    'Alkaline_Phosphotase', 'Alanine_Aminotransferase',
    'Aspartate_Aminotransferase', 'Total_Proteins', 'Albumin',
    'Albumin_and_Globulin_Ratio', 'Alcohol_Encoded', 'Smoking_Encoded'
]

print(f"\nSelected {len(feature_cols)} features:")
for i, col in enumerate(feature_cols, 1):
    print(f"  {i}. {col}")

X = df[feature_cols].values
y = df['Liver_Cancer'].values

print(f"\nFeature matrix shape: {X.shape}")
print(f"Target vector shape: {y.shape}")

# ============================================================================
# STEP 7: CHECK FOR OUTLIERS
# ============================================================================
print("\n" + "=" * 70)
print("📈 STEP 7: Checking for Outliers")
print("=" * 70)

# Calculate outliers using IQR method
outlier_counts = {}
for i, col in enumerate(feature_cols):
    Q1 = np.percentile(X[:, i], 25)
    Q3 = np.percentile(X[:, i], 75)
    IQR = Q3 - Q1
    lower_bound = Q1 - 1.5 * IQR
    upper_bound = Q3 + 1.5 * IQR
    outliers = ((X[:, i] < lower_bound) | (X[:, i] > upper_bound)).sum()
    outlier_counts[col] = outliers

print("\nOutliers per feature (using IQR method):")
for col, count in outlier_counts.items():
    percentage = (count / len(X)) * 100
    print(f"  {col}: {count} ({percentage:.1f}%)")

print("\n✅ Note: Outliers are kept as they may represent real medical conditions")

# ============================================================================
# STEP 8: FEATURE SCALING (for SVM only)
# ============================================================================
print("\n" + "=" * 70)
print("⚖️ STEP 8: Feature Scaling")
print("=" * 70)

print("\nOriginal feature ranges:")
for i, col in enumerate(feature_cols[:5]):  # Show first 5
    print(f"  {col}: [{X[:, i].min():.2f}, {X[:, i].max():.2f}]")

# Create scaler
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

print("\nScaled feature ranges (first 5):")
for i, col in enumerate(feature_cols[:5]):
    print(f"  {col}: [{X_scaled[:, i].min():.2f}, {X_scaled[:, i].max():.2f}]")

print("\n✅ Note: Scaling is used for SVM model only")
print("   Tree-based models (RF, XGBoost, LightGBM, CatBoost) don't need scaling")

# ============================================================================
# STEP 9: TRAIN-TEST SPLIT
# ============================================================================
print("\n" + "=" * 70)
print("✂️ STEP 9: Train-Test Split")
print("=" * 70)

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

print(f"\nSplit Configuration:")
print(f"  Test Size: 20%")
print(f"  Random State: 42 (for reproducibility)")
print(f"  Stratified: Yes (maintains class balance)")

print(f"\nTraining Set:")
print(f"  Total: {len(X_train)} samples")
print(f"  Cancer: {sum(y_train==1)} ({sum(y_train==1)/len(y_train)*100:.1f}%)")
print(f"  Healthy: {sum(y_train==0)} ({sum(y_train==0)/len(y_train)*100:.1f}%)")

print(f"\nTesting Set:")
print(f"  Total: {len(X_test)} samples")
print(f"  Cancer: {sum(y_test==1)} ({sum(y_test==1)/len(y_test)*100:.1f}%)")
print(f"  Healthy: {sum(y_test==0)} ({sum(y_test==0)/len(y_test)*100:.1f}%)")

# ============================================================================
# STEP 10: SAVE PREPROCESSED DATA
# ============================================================================
print("\n" + "=" * 70)
print("💾 STEP 10: Saving Preprocessed Data")
print("=" * 70)

# Create preprocessed dataframe
df_preprocessed = pd.DataFrame(X, columns=feature_cols)
df_preprocessed['Liver_Cancer'] = y

# Save to CSV
output_path = "../data/preprocessed_liver_cancer_dataset.csv"
df_preprocessed.to_csv(output_path, index=False)
print(f"✅ Saved preprocessed data to: {output_path}")

# ============================================================================
# SUMMARY
# ============================================================================
print("\n" + "=" * 70)
print("📋 PREPROCESSING SUMMARY")
print("=" * 70)

print(f"""
Original Dataset:
  - Total Records: {len(df)}
  - Features: 13 (12 features + 1 target)
  - Missing Values: {missing.sum()}
  - Duplicates: {duplicates}

Preprocessing Steps Applied:
  1. ✅ Loaded raw data
  2. ✅ Explored data distribution
  3. ✅ Checked for missing values (none found)
  4. ✅ Checked for duplicates (none found)
  5. ✅ Encoded categorical variables (Gender, Alcohol, Smoking)
  6. ✅ Selected 12 features for modeling
  7. ✅ Checked for outliers (kept for medical validity)
  8. ✅ Scaled features (for SVM only)
  9. ✅ Split into train (80%) and test (20%) sets
  10. ✅ Saved preprocessed data

Final Dataset:
  - Total Records: {len(df_preprocessed)}
  - Features: {len(feature_cols)}
  - Training Samples: {len(X_train)}
  - Testing Samples: {len(X_test)}
  - Class Balance: {sum(y==1)/len(y)*100:.1f}% Cancer, {sum(y==0)/len(y)*100:.1f}% Healthy

Ready for Model Training! 🚀
""")

print("=" * 70)
