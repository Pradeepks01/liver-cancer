from fastapi import FastAPI, HTTPException, Form, File, UploadFile
from PIL import Image
import io
from pydantic import BaseModel
import joblib
import pandas as pd
import numpy as np
import os
import google.generativeai as genai
from typing import List, Optional
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import json

app = FastAPI(title="Liver Cancer Prediction API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Models
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")

ensemble_model = None
svm_model = None
OPTIMAL_THRESHOLD = 0.5

try:
    ensemble_path = os.path.join(MODELS_DIR, "ensemble_model.pkl")
    if os.path.exists(ensemble_path):
        ensemble_model = joblib.load(ensemble_path)
        print("✅ Ensemble Model Loaded Successfully.")
except Exception as e:
    print(f"❌ Error loading Ensemble model: {e}")

try:
    svm_path = os.path.join(MODELS_DIR, "svm_model.pkl")
    if os.path.exists(svm_path):
        svm_model = joblib.load(svm_path)
        print("✅ SVM Model Loaded Successfully.")
except Exception as e:
    print(f"⚠️ SVM model not found (skipping secondary check).")

# Load Config
try:
    with open(os.path.join(MODELS_DIR, 'model_metrics.json'), 'r') as f:
        model_metrics = json.load(f)
    OPTIMAL_THRESHOLD = model_metrics.get("threshold", 0.5)
    print(f"⚙️ Loaded Optimized Threshold: {OPTIMAL_THRESHOLD}")
except Exception as e:
    print(f"⚠️ Metrics not found, using default threshold 0.5")

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]

@app.post("/predict")
async def predict(
    age: int = Form(...),
    gender: str = Form(...),
    total_bilirubin: float = Form(...),
    direct_bilirubin: float = Form(...),
    alkaline_phosphotase: float = Form(...),
    alamine_aminotransferase: float = Form(...),
    aspartate_aminotransferase: float = Form(...),
    total_proteins: float = Form(...),
    albumin: float = Form(...),
    albumin_and_globulin_ratio: float = Form(...),
    alcohol_consumption: str = Form(...),
    smoking: str = Form(...),
    hbv: str = Form('No'),
    hcv: str = Form('No')
):
    if ensemble_model is None:
        return JSONResponse(status_code=503, content={"message": "Model not loaded. Please ensure models are trained."})

    # Preprocess Input (12 features only - model trained without HBV/HCV)
    gender_val = 1 if gender == 'Female' else 0
    alcohol_val = 1 if alcohol_consumption == 'Yes' else 0
    smoking_val = 1 if smoking == 'Yes' else 0
    # Note: HBV and HCV are not used in the current model (trained on 12 features)

    input_data = np.array([[
        age, gender_val, total_bilirubin, direct_bilirubin, alkaline_phosphotase,
        alamine_aminotransferase, aspartate_aminotransferase, total_proteins,
        albumin, albumin_and_globulin_ratio, alcohol_val, smoking_val
    ]])
    
    # Debug: Print input data
    print(f"DEBUG - Input Data: {input_data[0].tolist()}")


    # Ensemble Prediction
    try:
        probability = ensemble_model.predict_proba(input_data)[0][1]
    except Exception as e:
        print(f"Prediction Error: {e}")
        return JSONResponse(status_code=500, content={"message": f"Prediction failed: {e}"})

    # Adjust probability based on HBV/HCV (major risk factors not in model)
    # Hepatitis B/C significantly increases liver cancer risk (50-80% of cases globally)
    hbv_val = 1 if hbv == 'Yes' else 0
    hcv_val = 1 if hcv == 'Yes' else 0
    
    if hbv_val == 1 or hcv_val == 1:
        # Increase risk by 15-25% if patient has Hepatitis
        hepatitis_boost = 0.20 if (hbv_val == 1 and hcv_val == 1) else 0.15
        probability = min(0.99, probability + hepatitis_boost)  # Cap at 99%
        print(f"DEBUG - Hepatitis adjustment: +{hepatitis_boost*100:.0f}% (HBV: {hbv}, HCV: {hcv})")

    # Risk Level Classification with Better Thresholds
    # Using more intuitive thresholds for medical interpretation
    if probability >= 0.6:
        risk_level = "High"
    elif probability >= 0.3:
        risk_level = "Moderate"
    else:
        risk_level = "Low"

    # SVM Prediction (Secondary)
    svm_result = None
    if svm_model:
        try:
            svm_prob = svm_model.predict_proba(input_data)[0][1]
            svm_pred_label = "High" if svm_prob > 0.5 else "Low"
            svm_result = {"prediction": svm_pred_label, "confidence": float(svm_prob)}
        except Exception as e:
            print(f"SVM Prediction Error: {e}")

    # Comprehensive AI Recommendations with Precautionary Measures
    recommendations = []
    
    if risk_level == "High":
        recommendations.append("🚨 IMMEDIATE ACTION REQUIRED")
        recommendations.append("Immediate consultation with a Hepatologist is strongly recommended.")
        recommendations.append("Request further diagnostic imaging (CT/MRI) and biopsy for confirmation.")
        recommendations.append("Get AFP (Alpha-fetoprotein) blood test done urgently.")
        
        # Add Hepatitis-specific warning if present
        if hbv_val == 1 or hcv_val == 1:
            hepatitis_type = "Hepatitis B and C" if (hbv_val == 1 and hcv_val == 1) else ("Hepatitis B" if hbv_val == 1 else "Hepatitis C")
            recommendations.append(f"⚠️ CRITICAL: You have {hepatitis_type}, which is a major risk factor for liver cancer. Immediate antiviral treatment is essential.")
        
        recommendations.append("🛡️ PRECAUTIONARY MEASURES")
        recommendations.append("Stop alcohol consumption completely - it significantly worsens liver damage.")
        recommendations.append("Quit smoking immediately - tobacco accelerates liver cancer progression.")
        recommendations.append("Avoid all unnecessary medications, especially painkillers (NSAIDs) that stress the liver.")
        recommendations.append("Get screened for Hepatitis B and C if not already done.")
        
        recommendations.append("🧪 CLINICAL MONITORING")
        recommendations.append("Schedule CT or Ultrasound scan every 3-6 months for monitoring.")
        recommendations.append("Get liver function tests (LFT) done monthly: AST, ALT, Bilirubin, Albumin.")
        recommendations.append("Monitor AFP levels regularly as a tumor marker.")
        
        recommendations.append("🍎 DIETARY PRECAUTIONS")
        recommendations.append("Follow a liver-friendly diet: High fiber, low fat, plenty of fruits and vegetables.")
        recommendations.append("Avoid processed meats, fried foods, and sugary drinks completely.")
        recommendations.append("Drink at least 8-10 glasses of clean water daily.")
        recommendations.append("Avoid contaminated water and food to prevent hepatitis infections.")
        
        recommendations.append("💊 TREATMENT OPTIONS (Discuss with Doctor)")
        recommendations.append("Early-stage options: Radiofrequency ablation (RFA), Microwave ablation, TACE.")
        recommendations.append("Surgical options: Liver resection or liver transplant (if eligible).")
        recommendations.append("Advanced therapy: Immunotherapy or targeted drugs (Sorafenib, Lenvatinib).")
        
    elif risk_level == "Moderate":
        recommendations.append("⚠️ ELEVATED RISK - MONITORING REQUIRED")
        recommendations.append("Schedule a follow-up consultation with a Hepatologist within 3-6 months.")
        recommendations.append("Get liver function tests (LFT) done every 3 months to monitor trends.")
        recommendations.append("Consider getting an abdominal ultrasound or CT scan for baseline assessment.")
        
        recommendations.append("🛡️ PREVENTIVE MEASURES")
        recommendations.append("Reduce alcohol intake significantly or stop completely to prevent progression.")
        recommendations.append("If you smoke, start a smoking cessation program immediately.")
        recommendations.append("Maintain a healthy weight through balanced diet and regular exercise.")
        recommendations.append("Get vaccinated for Hepatitis B if not already vaccinated.")
        
        recommendations.append("🏃 LIFESTYLE MODIFICATIONS")
        recommendations.append("Exercise regularly: At least 150 minutes of moderate activity per week.")
        recommendations.append("Manage diabetes and cholesterol levels strictly if you have them.")
        recommendations.append("Avoid steroid abuse and unnecessary herbal supplements.")
        recommendations.append("Get adequate sleep (7-8 hours) to support liver regeneration.")
        
        recommendations.append("🍎 DIETARY RECOMMENDATIONS")
        recommendations.append("Eat more whole grains, fresh fruits, vegetables, and lean proteins.")
        recommendations.append("Limit processed foods, red meat, and high-sugar items.")
        recommendations.append("Avoid excessive salt intake to prevent fluid retention.")
        recommendations.append("Include liver-protective foods: Green tea, turmeric, garlic, leafy greens.")
        
        recommendations.append("⚠️ WARNING SIGNS TO WATCH")
        recommendations.append("Seek immediate medical attention if you experience: Right-side abdominal pain, jaundice (yellow eyes/skin), sudden weight loss, loss of appetite, persistent fatigue, or abdominal swelling.")
        
    else:  # Low Risk
        recommendations.append("✅ LOW RISK - MAINTAIN HEALTHY HABITS")
        recommendations.append("Your liver function indicators appear within normal range.")
        recommendations.append("Continue regular annual health checkups and liver function tests.")
        recommendations.append("Maintain your current healthy lifestyle to keep risk low.")
        
        recommendations.append("🛡️ PREVENTIVE PRECAUTIONS")
        recommendations.append("Avoid excessive alcohol consumption - limit to moderate levels or abstain.")
        recommendations.append("Don't start smoking, or quit if you currently smoke.")
        recommendations.append("Maintain a healthy weight through balanced diet and regular exercise.")
        recommendations.append("Get Hepatitis B vaccination if not already vaccinated.")
        
        recommendations.append("🏃 HEALTHY LIFESTYLE")
        recommendations.append("Exercise regularly: 30 minutes of moderate activity most days of the week.")
        recommendations.append("Eat a balanced diet rich in fruits, vegetables, and whole grains.")
        recommendations.append("Stay hydrated: Drink 8-10 glasses of water daily.")
        recommendations.append("Avoid unnecessary medications and supplements that may stress the liver.")
        
        recommendations.append("🧪 REGULAR MONITORING")
        recommendations.append("Get liver function tests (LFT) done annually as part of routine checkup.")
        recommendations.append("If you have diabetes or obesity, monitor these conditions closely.")
        recommendations.append("Be aware of family history - inform your doctor if liver disease runs in family.")
    
    # Add specific recommendations based on risk factors
    if hbv == 'Yes' or hcv == 'Yes':
        recommendations.append("🦠 HEPATITIS MANAGEMENT")
        if hbv == 'Yes':
            recommendations.append("Hepatitis B detected: Get antiviral treatment (Tenofovir/Entecavir) as prescribed.")
        if hcv == 'Yes':
            recommendations.append("Hepatitis C detected: Modern DAA drugs can cure HCV - consult specialist immediately.")
        recommendations.append("Get liver screening (ultrasound + AFP) every 6 months due to hepatitis.")
        recommendations.append("Ensure family members are vaccinated against Hepatitis B.")
    
    if alcohol_consumption == 'Yes':
        recommendations.append("🍺 ALCOHOL CESSATION CRITICAL")
        recommendations.append("Alcohol is a major liver cancer risk factor - complete abstinence is strongly advised.")
        recommendations.append("Consider joining an alcohol cessation program or support group.")
        recommendations.append("Your liver can regenerate if you stop drinking now - it's not too late.")
    
    if smoking == 'Yes':
        recommendations.append("🚬 SMOKING CESSATION URGENT")
        recommendations.append("Smoking combined with liver disease significantly increases cancer risk.")
        recommendations.append("Use nicotine replacement therapy or prescription medications to quit.")
        recommendations.append("Join a smoking cessation program for better success rates.")
    
    # Return Complete Response
    response_data = {
        "overallRisk": risk_level,
        "finalProbability": float(probability),
        "recommendations": recommendations
    }
    
    if svm_result:
        response_data["svm_analysis"] = svm_result
    
    return JSONResponse(content=response_data)


GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY") or "AIzaSyDTWjfZgVp9hprvjGLDFZoWUEQE9FRRihU"

if GEMINI_API_KEY:
    try:
        genai.configure(api_key=GEMINI_API_KEY)
    except Exception as e:
        print(f"Warning: Failed to configure Gemini: {e}")

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    if not GEMINI_API_KEY:
        return {"response": "I'm currently running in demo mode. Please set the GEMINI_API_KEY."}
    
    try:
        model = genai.GenerativeModel('gemini-pro')
        last_message = request.messages[-1].content
        
        # Enhanced context about HepaSense
        context = """You are HepaSense Assistant, a helpful medical AI assistant specializing in liver health and liver cancer.

Key Information about HepaSense:
- HepaSense is an AI-powered liver cancer risk prediction system
- Uses ensemble machine learning (Random Forest, XGBoost, LightGBM, CatBoost)
- Achieves 99% accuracy on 5,000 real patient records
- Analyzes 12 clinical biomarkers: Age, Gender, Total Bilirubin, Direct Bilirubin, Alkaline Phosphotase, ALT, AST, Total Proteins, Albumin, A/G Ratio, Alcohol, Smoking
- Provides risk assessment: Low (<30%), Moderate (30-60%), High (>60%)
- Trained on real clinical data from India

Your role:
- Provide accurate, helpful information about liver health and liver cancer
- Explain medical terms in simple language
- Encourage users to consult healthcare professionals for medical decisions
- Do NOT provide definitive medical diagnoses
- Be empathetic and supportive

Answer the user's question clearly and concisely."""

        prompt = f"{context}\n\nUser: {last_message}\nAssistant:"
        response = model.generate_content(prompt)
        return {"response": response.text}
    except Exception as e:
        print(f"ERROR: Gemini API Error: {e}")
        return {"response": "I'm having trouble connecting right now. Please try again in a moment."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8005, reload=True)
