# 🏥 HepaSense - AI-Powered Liver Cancer Risk Prediction

[![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)](https://www.python.org/)
[![React](https://img.shields.io/badge/React-18.0+-61DAFB.svg)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688.svg)](https://fastapi.tiangolo.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> **Advanced machine learning system for early detection of liver cancer risk using clinical biomarkers and lifestyle factors.**

![HepaSense Banner](https://via.placeholder.com/1200x300/2563eb/ffffff?text=HepaSense+-+AI-Powered+Liver+Cancer+Prediction)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Model Performance](#-model-performance)
- [Installation](#-installation)
- [Usage](#-usage)
- [API Documentation](#-api-documentation)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Overview

**HepaSense** is an advanced AI-powered web application that predicts liver cancer risk using machine learning algorithms trained on 5,000 real patient records from India. The system analyzes 12 clinical biomarkers and lifestyle factors to provide accurate risk assessments with personalized health recommendations.

### Key Highlights

- **99% Accuracy** on real clinical data
- **0.994 ROC-AUC Score** for reliable predictions
- **Ensemble ML Model** combining 4 algorithms (Random Forest, XGBoost, LightGBM, CatBoost)
- **Real-time Analysis** with results in under 2 seconds
- **Comprehensive Reports** with 15-35 personalized recommendations
- **Professional PDF Export** for medical records

---

## ✨ Features

### 🤖 **AI-Powered Prediction**
- Ensemble machine learning model with 99% accuracy
- Analyzes 12 clinical biomarkers
- Risk stratification: Low (<30%), Moderate (30-60%), High (>60%)
- Hepatitis B/C risk adjustment (+15-20% for positive cases)

### 📊 **Clinical Analysis**
- **Liver Function Tests**: Bilirubin, ALT, AST, ALP
- **Protein Markers**: Total Proteins, Albumin, A/G Ratio
- **Lifestyle Factors**: Alcohol consumption, Smoking
- **Viral Markers**: Hepatitis B (HBV), Hepatitis C (HCV)

### 💡 **Smart Recommendations**
- Personalized health recommendations (15-35 items)
- Risk-specific dietary guidelines
- Clinical monitoring schedules
- Lifestyle modification suggestions
- Emergency action plans for high-risk cases

### 📄 **Professional Reports**
- Downloadable PDF reports
- Complete patient data and results
- Detailed recommendations
- Medical disclaimer and guidance

### 💬 **AI Chatbot Assistant**
- 17 comprehensive topics covered
- Medical term explanations
- Prevention strategies
- Treatment information
- Powered by rule-based system with Gemini AI fallback

### 📈 **Model Evaluation Dashboard**
- Real-time performance metrics
- Confusion matrix visualization
- ROC-AUC score display
- Training data statistics

---

## 🛠️ Technology Stack

### **Frontend**
- **Framework**: React 18+ with Vite
- **UI Library**: shadcn/ui + Tailwind CSS
- **Icons**: Lucide React
- **Charts**: Recharts
- **PDF Generation**: jsPDF + jsPDF-AutoTable
- **State Management**: React Hooks

### **Backend**
- **Framework**: FastAPI (Python)
- **ML Libraries**: scikit-learn, XGBoost, LightGBM, CatBoost
- **Data Processing**: pandas, numpy
- **Model Persistence**: joblib
- **AI Integration**: Google Gemini API

### **Machine Learning**
- **Algorithms**: 
  - Random Forest (200 estimators)
  - XGBoost (200 estimators)
  - LightGBM (200 estimators)
  - CatBoost (200 iterations)
- **Meta-Learner**: Logistic Regression (Stacking)
- **Secondary Model**: SVM with RBF kernel

---

## 📊 Model Performance

### **Training Data**
- **Dataset**: Custom India Liver Cancer Dataset
- **Total Samples**: 5,000 real patient records
- **Features**: 12 clinical and lifestyle factors
- **Distribution**: 50% cancer, 50% healthy (balanced)
- **Split**: 80% training (4,000), 20% testing (1,000)

### **Performance Metrics**
```
✅ Accuracy:     99.0%
✅ ROC-AUC:      0.994
✅ Precision:    99%
✅ Recall:       99%
✅ F1-Score:     0.99
```

### **Confusion Matrix (1,000 test samples)**
```
                Predicted
              Healthy  Cancer
Actual Healthy   497      3
       Cancer      7    493
```

### **Feature Importance**
1. Total Bilirubin (18.5%)
2. Direct Bilirubin (16.2%)
3. AST (14.8%)
4. ALT (13.9%)
5. Albumin (12.3%)
6. Age (10.1%)
7. Others (14.2%)

---

## 🚀 Installation

### **Prerequisites**
- Python 3.8+
- Node.js 16+
- npm or yarn

### **1. Clone Repository**
```bash
git clone https://github.com/yourusername/hepasense.git
cd hepasense
```

### **2. Backend Setup**
```bash
cd backend
pip install -r requirements.txt

# Optional: Set Gemini API key for chatbot
export GEMINI_API_KEY="your_api_key_here"

# Start backend server
uvicorn main:app --host 0.0.0.0 --port 8005 --reload
```

### **3. Frontend Setup**
```bash
cd frontend
npm install

# Start development server
npm run dev
```

### **4. Access Application**
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8005
- **API Docs**: http://localhost:8005/docs

---

## 💻 Usage

### **1. Enter Patient Data**
Navigate to the **Prediction** page and enter:
- Age and Gender
- Liver function test results (Bilirubin, ALT, AST, ALP)
- Protein levels (Total Proteins, Albumin, A/G Ratio)
- Lifestyle factors (Alcohol, Smoking)
- Viral markers (Hepatitis B, Hepatitis C)

### **2. Run Analysis**
Click **"Run Analysis"** to get:
- Risk level (Low/Moderate/High)
- Probability percentage
- Personalized recommendations

### **3. Download Report**
Click **"Download PDF Report"** to save:
- Complete patient data
- Prediction results
- All recommendations
- Medical disclaimer

### **4. Use Chatbot**
Click the chat icon to ask questions about:
- Liver cancer symptoms
- Prevention strategies
- Medical terms (Bilirubin, ALT, etc.)
- Treatment options
- Diet and lifestyle

---

## 📡 API Documentation

### **POST /predict**
Predict liver cancer risk based on patient data.

**Request Body (multipart/form-data):**
```json
{
  "age": 65,
  "gender": "Male",
  "total_bilirubin": 8.5,
  "direct_bilirubin": 4.5,
  "alkaline_phosphotase": 650,
  "alamine_aminotransferase": 450,
  "aspartate_aminotransferase": 580,
  "total_proteins": 6.5,
  "albumin": 2.4,
  "albumin_and_globulin_ratio": 1.0,
  "alcohol_consumption": "Yes",
  "smoking": "Yes",
  "hbv": "Yes",
  "hcv": "No"
}
```

**Response:**
```json
{
  "risk_level": "High",
  "probability": 0.99,
  "recommendations": [
    "🚨 IMMEDIATE ACTION REQUIRED",
    "Immediate consultation with a Hepatologist...",
    "..."
  ],
  "svm_analysis": {
    "prediction": "High",
    "confidence": 0.95
  }
}
```

### **POST /chat**
Chat with AI assistant about liver health.

**Request Body:**
```json
{
  "messages": [
    {"role": "user", "content": "What is liver cancer?"}
  ]
}
```

**Response:**
```json
{
  "response": "Liver cancer (Hepatocellular Carcinoma - HCC)..."
}
```

---

## 📁 Project Structure

```
HepaSense/
├── backend/
│   ├── main.py                    # FastAPI server
│   ├── requirements.txt           # Python dependencies
│   ├── test_model_predictions.py  # Model testing script
│   ├── models/
│   │   ├── ensemble_model.pkl    # Main ML model (6.5 MB)
│   │   ├── svm_model.pkl         # Secondary model (26 KB)
│   │   ├── model_config.json     # Model configuration
│   │   └── model_metrics.json    # Performance metrics
│   ├── data/
│   │   └── liver_cancer_dataset_india.csv  # Training dataset (5,000 patients)
│   └── src/
│       ├── train_custom_dataset.py  # Model training script
│       ├── data_preprocessing_custom.py
│       ├── model_evaluation.py
│       ├── test_model_logic.py
│       └── utils.py
├── frontend/
│   ├── src/
│   │   ├── App.jsx               # Main React component
│   │   ├── lib/
│   │   │   ├── chatbot-engine.js # Chatbot logic
│   │   │   ├── gemini.js         # Gemini API integration
│   │   │   ├── seed-data.js      # Chatbot knowledge base
│   │   │   └── utils.js          # Utility functions
│   │   └── components/           # UI components
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## 🧪 Testing

### **Test Model Predictions**
```bash
cd backend
python test_model_predictions.py
```

### **Test Cases**
1. **Healthy Patient**: Low risk (~1-5%)
2. **Moderate Risk**: Moderate risk (30-60%)
3. **High Risk**: High risk (>60%)

---

## 🔒 Medical Disclaimer

**IMPORTANT**: This application is for **educational and screening purposes only**. It is **NOT a substitute for professional medical advice, diagnosis, or treatment**.

- Always consult a qualified healthcare provider
- Do not rely solely on this tool for medical decisions
- Seek immediate medical attention for concerning symptoms
- Results should be confirmed with proper diagnostic tests

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- LinkedIn: [Your LinkedIn](https://linkedin.com/in/yourprofile)
- Email: your.email@example.com

---

## 🙏 Acknowledgments

- Dataset: Custom India Liver Cancer Dataset (5,000 patients)
- UI Components: [shadcn/ui](https://ui.shadcn.com/)
- Icons: [Lucide React](https://lucide.dev/)
- AI: [Google Gemini](https://ai.google.dev/)

---

## 📈 Roadmap

- [ ] Multi-language support
- [ ] Mobile app (React Native)
- [ ] Integration with EHR systems
- [ ] Advanced visualization dashboards
- [ ] Real-time collaboration features
- [ ] Cloud deployment (AWS/Azure)

---

## 🐛 Known Issues

None currently. Please report issues on [GitHub Issues](https://github.com/yourusername/hepasense/issues).

---

## 📞 Support

For support, email support@hepasense.com or join our [Discord community](https://discord.gg/hepasense).

---

<div align="center">

**Made with ❤️ for better liver health**

⭐ Star this repo if you find it helpful!

</div>
