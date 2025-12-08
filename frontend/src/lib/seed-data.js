export const CHAT_RULES = [
    {
        id: "greetings",
        keywords: ["hello", "hi", "hey", "start", "morning", "evening", "good"],
        response: "Hello! 👋 I'm your HepaSense AI assistant. I can help you with:\n\n• Understanding liver cancer symptoms\n• Explaining medical terms (Bilirubin, ALT, AST, etc.)\n• Learning about prevention strategies\n• Understanding how our AI model works\n• Interpreting your risk assessment\n\nWhat would you like to know?",
        followUp: ["What are the symptoms?", "How does the AI work?", "Explain liver enzymes"]
    },
    {
        id: "liver_cancer_definition",
        keywords: ["what is liver cancer", "liver cancer", "cancer", "hepatocellular", "hcc", "define", "definition"],
        response: "🏥 Liver Cancer Explained:\n\nLiver cancer (Hepatocellular Carcinoma - HCC) is a type of cancer that begins in the liver cells.\n\n**Key Facts:**\n• 6th most common cancer worldwide\n• More common in men than women\n• Often develops in people with chronic liver diseases\n• Can be primary (starts in liver) or secondary (spreads from elsewhere)\n\n**Main Types:**\n• Hepatocellular Carcinoma (HCC) - 75% of cases\n• Cholangiocarcinoma (bile duct cancer)\n• Hepatoblastoma (rare, affects children)\n\n**Risk Factors:**\n• Chronic Hepatitis B or C infection\n• Cirrhosis (liver scarring)\n• Heavy alcohol use\n• Fatty liver disease\n• Smoking\n• Diabetes and obesity",
        followUp: ["What are symptoms?", "How to prevent it?", "What causes cirrhosis?"]
    },
    {
        id: "causes",
        keywords: ["cause", "why", "reason", "get", "develop"],
        response: "🔍 Causes of Liver Cancer:\n\n**Primary Causes:**\n• Chronic Hepatitis B (50-80% of cases globally)\n• Chronic Hepatitis C (10-25% of cases)\n• Cirrhosis from any cause\n• Alcohol-related liver disease\n• Non-alcoholic fatty liver disease (NAFLD)\n\n**Risk Factors:**\n• Aflatoxin exposure (moldy grains/nuts)\n• Smoking tobacco\n• Diabetes and obesity\n• Inherited liver diseases\n• Anabolic steroid use\n• Age (risk increases after 50)\n• Gender (2-3x more common in men)\n\n**Prevention:**\nMany causes are preventable through vaccination, lifestyle changes, and regular screening!",
        followUp: ["How to prevent?", "What is Hepatitis?", "Tell me about cirrhosis"]
    },
    {
        id: "risk_factors",
        keywords: ["risk", "factor", "chance", "likely", "probability"],
        response: "⚠️ Liver Cancer Risk Factors:\n\n**High Risk:**\n🔴 Chronic Hepatitis B or C\n🔴 Cirrhosis (any cause)\n🔴 Heavy alcohol use (>3 drinks/day)\n🔴 Aflatoxin exposure\n\n**Moderate Risk:**\n🟡 Fatty liver disease (NAFLD/NASH)\n🟡 Diabetes\n🟡 Obesity (BMI >30)\n🟡 Smoking\n\n**Lower Risk:**\n🟢 Family history\n🟢 Age >50\n🟢 Male gender\n🟢 Certain inherited conditions\n\n**Good News:**\nMany risk factors are modifiable! Vaccination, lifestyle changes, and regular screening can significantly reduce your risk.",
        followUp: ["How to reduce risk?", "Prevention tips", "What is cirrhosis?"]
    },
    {
        id: "hepatitis",
        keywords: ["hepatitis", "hep b", "hep c", "hbv", "hcv", "viral"],
        response: "🦠 Hepatitis and Liver Cancer:\n\n**Hepatitis B (HBV):**\n• Causes 50-80% of liver cancers globally\n• Vaccine available and highly effective\n• Can be chronic (lifelong infection)\n• Antiviral medications available\n\n**Hepatitis C (HCV):**\n• Causes 10-25% of liver cancers\n• No vaccine yet\n• Curable with antiviral medications (90%+ cure rate)\n• Often asymptomatic until advanced\n\n**Prevention:**\n✅ Get vaccinated for Hepatitis B\n✅ Avoid sharing needles\n✅ Practice safe sex\n✅ Screen blood products\n✅ Get tested if at risk\n\n**Important:**\nIf you have chronic hepatitis, regular monitoring and treatment can prevent liver cancer!",
        followUp: ["How to get vaccinated?", "Treatment options", "What is cirrhosis?"]
    },
    {
        id: "cirrhosis",
        keywords: ["cirrhosis", "scarring", "scar", "fibrosis"],
        response: "🩺 Cirrhosis Explained:\n\nCirrhosis is severe scarring of the liver caused by chronic damage.\n\n**Common Causes:**\n• Chronic alcohol abuse (most common)\n• Chronic Hepatitis B or C\n• Fatty liver disease (NAFLD)\n• Autoimmune hepatitis\n• Bile duct diseases\n\n**How it Leads to Cancer:**\n• Damaged liver cells try to repair themselves\n• Repeated repair → scarring\n• Scarring → abnormal cell growth\n• Abnormal cells → cancer risk increases 20-30x\n\n**Stages:**\n• Compensated: Liver still functions\n• Decompensated: Liver failure symptoms\n\n**Prevention:**\n✅ Limit alcohol\n✅ Treat hepatitis\n✅ Maintain healthy weight\n✅ Regular monitoring if diagnosed",
        followUp: ["Can cirrhosis be reversed?", "Alcohol impact", "Prevention tips"]
    },
    {
        id: "symptoms",
        keywords: ["symptom", "sign", "feeling", "pain", "sick", "ill"],
        response: "Common symptoms of liver cancer include:\n\n• Unexplained weight loss\n• Loss of appetite\n• Upper abdominal pain or discomfort\n• Nausea and vomiting\n• General weakness and fatigue\n• Abdominal swelling (ascites)\n• Jaundice (yellowing of skin and eyes)\n• White, chalky stools\n\n⚠️ If you experience these symptoms, please consult a healthcare professional immediately.",
        followUp: ["What causes liver cancer?", "How can I prevent it?", "Explain jaundice"]
    },
    {
        id: "prevention",
        keywords: ["prevent", "avoid", "protect", "risk", "reduction", "stop"],
        response: "To reduce liver cancer risk:\n\n✅ Limit or avoid alcohol consumption\n✅ Maintain healthy weight (BMI 18.5-24.9)\n✅ Get vaccinated against Hepatitis B\n✅ Avoid Hepatitis C infection\n✅ Don't smoke or quit smoking\n✅ Eat a balanced diet rich in fruits and vegetables\n✅ Exercise regularly (150 min/week)\n✅ Avoid aflatoxins (moldy grains/nuts)\n✅ Get regular liver function tests if at risk",
        followUp: ["Tell me about alcohol risks", "Is smoking bad for liver?", "What is a healthy diet?"]
    },
    {
        id: "alcohol",
        keywords: ["alcohol", "drink", "liquor", "beer", "wine", "drinking"],
        response: "🍺 Alcohol and Liver Health:\n\nChronic heavy alcohol consumption is a leading cause of:\n• Fatty liver disease\n• Cirrhosis (scarring)\n• Liver cancer\n\n💡 Good news: Limiting or stopping alcohol allows your liver to regenerate and significantly reduces cancer risk.\n\n⚠️ If you have liver disease, complete abstinence is recommended.",
        followUp: ["How does smoking affect the liver?", "What are good foods for the liver?", "Tell me about cirrhosis"]
    },
    {
        id: "smoking",
        keywords: ["smoke", "smoking", "cigarette", "tobacco", "vape"],
        response: "🚬 Smoking and Liver Cancer:\n\nSmoking tobacco:\n• Increases liver cancer risk by 2x\n• Damages liver cells directly\n• Increases risk even more if you have Hepatitis B or C\n• Impairs liver's ability to process toxins\n\n✅ Quitting smoking at any age reduces your risk!",
        followUp: ["What about alcohol?", "How to quit smoking?", "General prevention tips"]
    },
    {
        id: "bilirubin",
        keywords: ["bilirubin", "yellow", "jaundice"],
        response: "📊 Bilirubin Explained:\n\nBilirubin is a yellowish substance produced when red blood cells break down.\n\n**Normal Ranges:**\n• Total Bilirubin: 0.1-1.2 mg/dL\n• Direct Bilirubin: 0-0.3 mg/dL\n\n**High levels indicate:**\n• Liver not functioning properly\n• Bile duct blockage\n• Can cause jaundice (yellowing of skin/eyes)\n\nOur AI model uses both Total and Direct Bilirubin for accurate prediction.",
        followUp: ["What is Albumin?", "Explain liver enzymes", "What is jaundice?"]
    },
    {
        id: "albumin",
        keywords: ["albumin", "protein", "globulin"],
        response: "🧪 Albumin Explained:\n\nAlbumin is the main protein made by your liver.\n\n**Normal Range:** 3.5-5.5 g/dL\n\n**Functions:**\n• Maintains fluid balance in blood\n• Transports hormones and nutrients\n• Prevents fluid leakage into tissues\n\n**Low levels indicate:**\n• Liver disease or damage\n• Malnutrition\n• Kidney disease\n\nOur AI analyzes Albumin and A/G Ratio for assessment.",
        followUp: ["What is Bilirubin?", "What is A/G Ratio?", "How does the model work?"]
    },
    {
        id: "enzymes",
        keywords: ["enzyme", "alkaline", "phosphotase", "aminotransferase", "alp", "alt", "ast", "sgpt", "sgot"],
        response: "🔬 Liver Enzymes Explained:\n\n**ALT (SGPT):**\n• Normal: 7-56 IU/L\n• Found mainly in liver\n• Elevated = liver damage\n\n**AST (SGOT):**\n• Normal: 5-40 IU/L\n• Found in liver, heart, muscles\n• Elevated = liver/heart damage\n\n**Alkaline Phosphotase (ALP):**\n• Normal: 44-147 IU/L\n• Elevated = bile duct blockage\n\nOur AI uses all three for accurate prediction!",
        followUp: ["What is normal range?", "Causes of high enzymes", "Explain Bilirubin"]
    },
    {
        id: "model_info",
        keywords: ["model", "ai", "accuracy", "work", "predict", "machine learning", "algorithm", "how"],
        response: "🤖 HepaSense AI Model:\n\n**Technology:**\n• Ensemble Machine Learning\n• 4 algorithms: Random Forest, XGBoost, LightGBM, CatBoost\n• Logistic Regression meta-learner\n\n**Performance:**\n• 99% Accuracy\n• 0.994 ROC-AUC Score\n• Trained on 5,000 real patient records\n\n**Analyzes 12 Biomarkers:**\nAge, Gender, Total Bilirubin, Direct Bilirubin, ALP, ALT, AST, Total Proteins, Albumin, A/G Ratio, Alcohol, Smoking\n\n**Risk Levels:**\n• Low: <30% probability\n• Moderate: 30-60%\n• High: >60%",
        followUp: ["What parameters are used?", "Is it 100% accurate?", "How to interpret results?"]
    },
    {
        id: "hepa_sense",
        keywords: ["hepa", "sense", "hepasense", "system", "platform", "app"],
        response: "🏥 About HepaSense:\n\nHepaSense is an AI-powered liver cancer risk prediction system.\n\n**Key Features:**\n✅ 99% accurate predictions\n✅ Trained on 5,000 real patients from India\n✅ Analyzes 12 clinical biomarkers\n✅ Instant results (<2 seconds)\n✅ Personalized recommendations (15-35 items)\n✅ Professional PDF reports\n✅ AI chatbot support\n\n**Mission:**\nMaking sophisticated liver health monitoring accessible to everyone through advanced machine learning.",
        followUp: ["How accurate is it?", "What biomarkers are used?", "How does it work?"]
    },
    {
        id: "treatment",
        keywords: ["treatment", "cure", "therapy", "medicine", "doctor", "hospital"],
        response: "🏥 Liver Cancer Treatment:\n\nTreatment depends on stage and health:\n\n**Early Stage:**\n• Surgery (resection or transplant)\n• Ablation therapy\n• High success rate\n\n**Advanced Stage:**\n• Chemotherapy\n• Targeted therapy\n• Immunotherapy\n• Radiation\n\n**Important:**\n⚠️ Early detection is key! Regular screening if you have risk factors.\n⚠️ Always consult an oncologist for treatment decisions.",
        followUp: ["What are survival rates?", "Tell me about early detection", "Prevention tips"]
    },
    {
        id: "diet",
        keywords: ["diet", "food", "eat", "nutrition", "healthy"],
        response: "🍎 Liver-Healthy Diet:\n\n**Best Foods:**\n✅ Leafy greens (spinach, kale)\n✅ Cruciferous vegetables (broccoli)\n✅ Berries (blueberries, cranberries)\n✅ Fatty fish (salmon, sardines)\n✅ Nuts (walnuts, almonds)\n✅ Olive oil\n✅ Green tea\n✅ Garlic and turmeric\n\n**Avoid:**\n❌ Alcohol\n❌ Processed foods\n❌ Fried foods\n❌ High-sodium foods\n❌ Refined sugars",
        followUp: ["What about exercise?", "Prevention tips", "Tell me about alcohol"]
    }
];
