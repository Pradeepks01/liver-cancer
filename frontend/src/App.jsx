import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createChatbot } from '@/lib/chatbot-engine.js';
import { Activity, Brain, MessageSquare, BarChart3, Heart, Home, AlertCircle, CheckCircle, TrendingUp, Download, Send, Menu, Info } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ModeToggle } from '@/components/mode-toggle';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// --- Navbar Component ---

const Navbar = ({ currentPage, onNavigate }) => {
    const navItems = [
        { id: 'landing', label: 'Home', icon: Home },
        { id: 'prediction', label: 'Prediction', icon: Brain },
        { id: 'recovery', label: 'Recovery', icon: Heart },
        { id: 'evaluation', label: 'Evaluation', icon: BarChart3 },
        { id: 'about', label: 'About', icon: Info },
    ];

    return (
        <nav className="border-b bg-card shadow-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                <div
                    className="flex items-center space-x-3 cursor-pointer"
                    onClick={() => onNavigate('landing')}
                >
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <Activity className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xl font-bold text-foreground">HepaSense</span>
                </div>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center space-x-6">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => onNavigate(item.id)}
                            className={`flex items-center text-sm font-medium transition-colors hover:text-primary ${currentPage === item.id
                                ? 'text-primary font-bold'
                                : 'text-muted-foreground'
                                }`}
                        >
                            <item.icon className="w-4 h-4 mr-2" />
                            {item.label}
                        </button>
                    ))}
                </div>

                <div className="flex items-center space-x-4">
                    <ModeToggle />

                    {/* Mobile Menu */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild className="md:hidden">
                            <Button variant="outline" size="icon">
                                <Menu className="h-5 w-5" />
                                <span className="sr-only">Toggle menu</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            {navItems.map((item) => (
                                <DropdownMenuItem key={item.id} onClick={() => onNavigate(item.id)}>
                                    <item.icon className="w-4 h-4 mr-2" />
                                    {item.label}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </nav>
    );
};

// --- Floating Chat Widget ---

const FloatingChatWidget = ({
    isOpen,
    onToggle,
    chatMessages,
    chatInput,
    setChatInput,
    handleChatSubmit,
    isTyping
}) => {
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (isOpen && messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [chatMessages, isOpen]);

    return (
        <>
            {/* Chat Button */}
            <button
                onClick={onToggle}
                className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center hover:scale-110"
                aria-label="Toggle Chat"
            >
                {isOpen ? (
                    <span className="text-2xl">×</span>
                ) : (
                    <>
                        <MessageSquare className="w-6 h-6" />
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full animate-pulse"></span>
                    </>
                )}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 z-40 w-96 h-[500px] bg-card rounded-2xl shadow-2xl border border-border flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                                <MessageSquare className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="font-semibold">HepaSense Assistant</h3>
                                <p className="text-xs text-blue-100">Always here to help</p>
                            </div>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/30">
                        {chatMessages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div
                                    className={`max-w-[80%] rounded-2xl px-4 py-2 ${msg.role === 'user'
                                        ? 'bg-blue-500 text-white rounded-br-sm'
                                        : 'bg-card border border-border rounded-bl-sm'
                                        }`}
                                >
                                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="bg-card border border-border rounded-2xl rounded-bl-sm px-4 py-3">
                                    <div className="flex space-x-2">
                                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div className="p-4 border-t bg-card">
                        <form onSubmit={handleChatSubmit} className="flex space-x-2">
                            <Input
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                placeholder="Ask me anything..."
                                className="flex-1"
                                disabled={isTyping}
                            />
                            <Button type="submit" size="icon" disabled={isTyping || !chatInput.trim()}>
                                <Send className="w-4 h-4" />
                            </Button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};


// --- Page Components (Cleaned of local Navbars) ---

const LandingPage = ({ onNavigate }) => (
    <div className="h-full bg-background text-foreground overflow-y-auto">
        {/* Hero Section */}
        <section className="relative py-20 px-4 md:px-6 lg:px-8 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 overflow-hidden">
            <div className="max-w-5xl mx-auto text-center relative z-10">
                <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary text-primary-foreground hover:bg-primary/80 mb-6">
                    v2.0 Now Available
                </div>
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
                    Early Detection Saves Lives
                </h1>
                <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
                    Leveraging advanced Machine Learning algorithms to predict Liver Cancer risk with high accuracy. Fast, privacy-focused, and accessible.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <Button size="lg" className="h-12 px-8 text-lg" onClick={() => onNavigate('prediction')}>
                        Start Free Assessment <Brain className="ml-2 w-5 h-5" />
                    </Button>
                    <Button size="lg" variant="outline" className="h-12 px-8 text-lg" onClick={() => onNavigate('evaluation')}>
                        View Model Performance
                    </Button>
                </div>
            </div>
        </section>

        {/* Features Grid */}
        <section className="py-16 px-4 bg-card/50">
            <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
                <Card className="bg-background border shadow-sm">
                    <CardHeader>
                        <Activity className="w-10 h-10 text-blue-500 mb-2" />
                        <CardTitle>High Precision Models</CardTitle>
                        <CardDescription>
                            Powered by Stacking Ensemble (RF, XGB, LGBM, CatBoost), trained on 4,500+ clinical samples for robust predictions.
                        </CardDescription>
                    </CardHeader>
                </Card>
                <Card className="bg-background border shadow-sm">
                    <CardHeader>
                        <TrendingUp className="w-10 h-10 text-green-500 mb-2" />
                        <CardTitle>Real-Time Analysis</CardTitle>
                        <CardDescription>
                            Get instant results based on standard biochemical markers like Bilirubin, Albumin, and enzymes (ALT, AST).
                        </CardDescription>
                    </CardHeader>
                </Card>
                <Card className="bg-background border shadow-sm">
                    <CardHeader>
                        <CheckCircle className="w-10 h-10 text-purple-500 mb-2" />
                        <CardTitle>Privacy First</CardTitle>
                        <CardDescription>
                            Your health data is processed locally for the prediction session and is never stored permanently on our servers.
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>
        </section>

        {/* Interactive Modules Preview */}
        <section className="py-20 px-4">
            <div className="max-w-7xl mx-auto">
                <h2 className="text-3xl font-bold text-center mb-12">Comprehensive Health Tools</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card className="cursor-pointer hover:border-blue-500 transition-all hover:scale-105 bg-card" onClick={() => onNavigate('prediction')}>
                        <CardHeader>
                            <Brain className="w-12 h-12 text-blue-600 mb-4" />
                            <CardTitle>Prediction</CardTitle>
                            <CardDescription>Run the ML risk assessment model.</CardDescription>
                        </CardHeader>
                    </Card>
                    <Card className="cursor-pointer hover:border-green-500 transition-all hover:scale-105 bg-card" onClick={() => onNavigate('chatbot')}>
                        <CardHeader>
                            <MessageSquare className="w-12 h-12 text-green-600 mb-4" />
                            <CardTitle>Virtual Assistant</CardTitle>
                            <CardDescription>Ask questions about liver health.</CardDescription>
                        </CardHeader>
                    </Card>
                    <Card className="cursor-pointer hover:border-red-500 transition-all hover:scale-105 bg-card" onClick={() => onNavigate('recovery')}>
                        <CardHeader>
                            <Heart className="w-12 h-12 text-red-600 mb-4" />
                            <CardTitle>Recovery Tips</CardTitle>
                            <CardDescription>Lifestyle guides and prevention.</CardDescription>
                        </CardHeader>
                    </Card>
                    <Card className="cursor-pointer hover:border-purple-500 transition-all hover:scale-105 bg-card" onClick={() => onNavigate('evaluation')}>
                        <CardHeader>
                            <BarChart3 className="w-12 h-12 text-purple-600 mb-4" />
                            <CardTitle>Evaluation</CardTitle>
                            <CardDescription>See technical accuracy metrics.</CardDescription>
                        </CardHeader>
                    </Card>
                </div>
            </div>
        </section>

        {/* How it Works Section */}
        <section className="py-16 px-4 bg-muted/30">
            <div className="max-w-4xl mx-auto text-center">
                <h2 className="text-3xl font-bold mb-12">How It Works</h2>
                <div className="grid md:grid-cols-3 gap-8">
                    <div className="relative">
                        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4 dark:bg-blue-900 dark:text-blue-200">1</div>
                        <h3 className="font-semibold mb-2">Enter Clinical Data</h3>
                        <p className="text-muted-foreground text-sm">Input comprehensive patient details including lab results (Bilirubin, Enzymes) and viral history (Hepatitis B & C).</p>
                    </div>
                    <div className="relative">
                        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4 dark:bg-blue-900 dark:text-blue-200">2</div>
                        <h3 className="font-semibold mb-2">Ensemble Analysis</h3>
                        <p className="text-muted-foreground text-sm">Our advanced Stacking Ensemble model (RF, XGBoost, LightGBM, CatBoost) processes 14 features for maximum precision.</p>
                    </div>
                    <div className="relative">
                        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4 dark:bg-blue-900 dark:text-blue-200">3</div>
                        <h3 className="font-semibold mb-2">Get Instant Results</h3>
                        <p className="text-muted-foreground text-sm">Receive a precise risk prediction score, actionable health recommendations, and a downloadable medical report.</p>
                    </div>
                </div>
            </div>
        </section>

        {/* Footer */}
        <footer className="py-8 text-center text-muted-foreground text-sm border-t bg-card">
            <p>© 2024 HepaSense . Designed for educational and healthcare support purposes.</p>
        </footer>
    </div>
);



const PredictionPage = ({ formData, setFormData, handlePrediction, loading, onNavigate }) => {

    // Medical reference ranges based on real clinical data
    const medicalLimits = {
        age: 120,
        total_bilirubin: 50,
        direct_bilirubin: 20,
        alkaline_phosphotase: 2000,
        alamine_aminotransferase: 5000,
        aspartate_aminotransferase: 5000,
        total_proteins: 12,
        albumin: 6,
        albumin_and_globulin_ratio: 5
    };

    // Helper to allow typing but validate with medical limits
    const handleInputChange = (field, value, max) => {
        // Allow empty value
        if (value === '') {
            setFormData(prev => ({ ...prev, [field]: '' }));
            return;
        }

        // Prevent extremely long numbers (max 10 characters to avoid freeze)
        if (value.length > 10) {
            return; // Block input if too long
        }

        // Allow any numeric input while typing
        const num = parseFloat(value);
        if (!isNaN(num) || value.endsWith('.')) {
            // Use field-specific medical limit
            const limit = medicalLimits[field] || max || 9999;

            // Prevent values exceeding medical limits
            if (num > limit) {
                return; // Block if exceeds medical limit
            }

            // Update state immediately (allow typing)
            setFormData(prev => ({ ...prev, [field]: value }));
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8 text-foreground">Liver Health Analysis</h1>


            <div className="grid lg:grid-cols-3 gap-8">
                {/* col-span-3: Clinical Data Form (Full Width) */}
                <div className="lg:col-span-3">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Activity className="w-5 h-5 text-blue-500" />
                                Clinical Data
                            </CardTitle>
                            <CardDescription>Enter biochemical parameters from lab report.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <Label>Age</Label>
                                    <Input type="number" min="1" max="120" value={formData.age} onChange={e => handleInputChange('age', e.target.value, 120)} />
                                </div>
                                <div>
                                    <Label>Gender</Label>
                                    <select className="w-full border rounded-md p-2 bg-background text-foreground" value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })}>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                    </select>
                                </div>
                                <div>
                                    <Label>Total Bilirubin (mg/dL)</Label>
                                    <Input type="number" min="0" max="50" step="0.1" value={formData.total_bilirubin} onChange={e => handleInputChange('total_bilirubin', e.target.value, 50)} />
                                </div>
                                <div>
                                    <Label>Direct Bilirubin (mg/dL)</Label>
                                    <Input type="number" min="0" max="25" step="0.1" value={formData.direct_bilirubin} onChange={e => handleInputChange('direct_bilirubin', e.target.value, 25)} />
                                </div>
                                <div>
                                    <Label>Alkaline Phosphotase (IU/L)</Label>
                                    <Input type="number" min="10" max="2000" value={formData.alkaline_phosphotase} onChange={e => handleInputChange('alkaline_phosphotase', e.target.value, 2000)} />
                                </div>
                                <div>
                                    <Label>Alamine Aminotransferase - ALT (IU/L)</Label>
                                    <Input type="number" min="5" max="2000" value={formData.alamine_aminotransferase} onChange={e => handleInputChange('alamine_aminotransferase', e.target.value, 2000)} />
                                </div>
                                <div>
                                    <Label>Aspartate Aminotransferase - AST (IU/L)</Label>
                                    <Input type="number" min="5" max="2000" value={formData.aspartate_aminotransferase} onChange={e => handleInputChange('aspartate_aminotransferase', e.target.value, 2000)} />
                                </div>
                                <div>
                                    <Label>Total Proteins (g/dL)</Label>
                                    <Input type="number" min="1" max="15" step="0.1" value={formData.total_proteins} onChange={e => handleInputChange('total_proteins', e.target.value, 15)} />
                                </div>
                                <div>
                                    <Label>Albumin (g/dL)</Label>
                                    <Input type="number" min="1" max="10" step="0.1" value={formData.albumin} onChange={e => handleInputChange('albumin', e.target.value, 10)} />
                                </div>
                                <div>
                                    <Label>Albumin/Globulin Ratio</Label>
                                    <Input type="number" min="0.1" max="5.0" step="0.1" value={formData.albumin_and_globulin_ratio} onChange={e => handleInputChange('albumin_and_globulin_ratio', e.target.value, 5.0)} />
                                </div>

                                {/* Switch Toggles */}
                                <div className="flex flex-col justify-end">
                                    <div className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-card hover:bg-accent/50 transition-colors">
                                        <Label className="text-base cursor-pointer flex-1" onClick={() => setFormData({ ...formData, alcohol_consumption: formData.alcohol_consumption === 'Yes' ? 'No' : 'Yes' })}>
                                            Alcohol Consumption
                                        </Label>
                                        <div className="flex items-center space-x-2">
                                            <span className={`text-sm font-medium w-8 text-right ${formData.alcohol_consumption === 'Yes' ? 'text-blue-600' : 'text-muted-foreground'}`}>
                                                {formData.alcohol_consumption}
                                            </span>
                                            <Switch
                                                checked={formData.alcohol_consumption === 'Yes'}
                                                onCheckedChange={(checked) => setFormData({ ...formData, alcohol_consumption: checked ? 'Yes' : 'No' })}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col justify-end">
                                    <div className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-card hover:bg-accent/50 transition-colors">
                                        <Label className="text-base cursor-pointer flex-1" onClick={() => setFormData({ ...formData, smoking: formData.smoking === 'Yes' ? 'No' : 'Yes' })}>
                                            Smoking
                                        </Label>
                                        <div className="flex items-center space-x-2">
                                            <span className={`text-sm font-medium w-8 text-right ${formData.smoking === 'Yes' ? 'text-blue-600' : 'text-muted-foreground'}`}>
                                                {formData.smoking}
                                            </span>
                                            <Switch
                                                checked={formData.smoking === 'Yes'}
                                                onCheckedChange={(checked) => setFormData({ ...formData, smoking: checked ? 'Yes' : 'No' })}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col justify-end">
                                    <div className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-card hover:bg-accent/50 transition-colors">
                                        <Label className="text-base cursor-pointer flex-1" onClick={() => setFormData({ ...formData, hbv: formData.hbv === 'Yes' ? 'No' : 'Yes' })}>
                                            History of Hepatitis B (HBV)
                                        </Label>
                                        <div className="flex items-center space-x-2">
                                            <span className={`text-sm font-medium w-8 text-right ${formData.hbv === 'Yes' ? 'text-blue-600' : 'text-muted-foreground'}`}>
                                                {formData.hbv}
                                            </span>
                                            <Switch
                                                checked={formData.hbv === 'Yes'}
                                                onCheckedChange={(checked) => setFormData({ ...formData, hbv: checked ? 'Yes' : 'No' })}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col justify-end">
                                    <div className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm bg-card hover:bg-accent/50 transition-colors">
                                        <Label className="text-base cursor-pointer flex-1" onClick={() => setFormData({ ...formData, hcv: formData.hcv === 'Yes' ? 'No' : 'Yes' })}>
                                            History of Hepatitis C (HCV)
                                        </Label>
                                        <div className="flex items-center space-x-2">
                                            <span className={`text-sm font-medium w-8 text-right ${formData.hcv === 'Yes' ? 'text-blue-600' : 'text-muted-foreground'}`}>
                                                {formData.hcv}
                                            </span>
                                            <Switch
                                                checked={formData.hcv === 'Yes'}
                                                onCheckedChange={(checked) => setFormData({ ...formData, hcv: checked ? 'Yes' : 'No' })}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8">
                                <Button className="w-full h-12 text-lg shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0" onClick={handlePrediction} disabled={loading}>
                                    <Brain className="w-5 h-5 mr-2" />
                                    {loading ? 'Analyzing Prediction Models...' : 'Run Analysis'}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div >
            </div >
        </div >
    );
};

const ResultsPage = ({ predictionResult, formData, onNavigate }) => {


    const generatePDF = () => {
        const doc = new jsPDF();

        // Add Logo/Header
        doc.setFillColor(37, 99, 235); // Blue header
        doc.rect(0, 0, 210, 40, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.text("HepaSense Medical Report", 105, 20, { align: "center" });
        doc.setFontSize(10);
        doc.text("ML-Powered Liver Health Assessment", 105, 30, { align: "center" });

        // Patient Details Section
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(14);
        doc.text("Patient Details", 14, 55);

        doc.setFontSize(10);
        const patientData = [
            ["Age", formData.age, "Gender", formData.gender],
            ["Alcohol Consumption", formData.alcohol_consumption, "Smoking", formData.smoking],
            ["History of Hepatitis B", formData.hbv, "History of Hepatitis C", formData.hcv]
        ];

        autoTable(doc, {
            startY: 60,
            head: [],
            body: patientData,
            theme: 'plain',
            styles: { fontSize: 10, cellPadding: 2 },
            columnStyles: { 0: { fontStyle: 'bold', width: 40 }, 2: { fontStyle: 'bold', width: 40 } }
        });

        // Clinical Indicators Section
        doc.setFontSize(14);
        doc.text("Clinical Indicators", 14, doc.lastAutoTable.finalY + 15);

        const clinicalData = [
            ["Total Bilirubin", formData.total_bilirubin, "Direct Bilirubin", formData.direct_bilirubin],
            ["Alk. Phosphotase", formData.alkaline_phosphotase, "Total Proteins", formData.total_proteins],
            ["ALT (SGPT)", formData.alamine_aminotransferase, "AST (SGOT)", formData.aspartate_aminotransferase],
            ["Albumin", formData.albumin, "A/G Ratio", formData.albumin_and_globulin_ratio]
        ];

        autoTable(doc, {
            startY: doc.lastAutoTable.finalY + 20,
            head: [],
            body: clinicalData,
            theme: 'striped',
            styles: { fontSize: 10, cellPadding: 3 },
            columnStyles: { 0: { fontStyle: 'bold' }, 2: { fontStyle: 'bold' } }
        });

        // Analysis Result Section
        doc.setFontSize(14);
        doc.text("Analysis Result", 14, doc.lastAutoTable.finalY + 15);

        // Risk Box
        const riskColor = predictionResult.overallRisk === 'High' ? [220, 38, 38] : predictionResult.overallRisk === 'Moderate' ? [234, 179, 8] : [22, 163, 74];
        doc.setDrawColor(...riskColor);
        doc.setLineWidth(1);
        doc.rect(14, doc.lastAutoTable.finalY + 20, 182, 25);

        doc.setFontSize(16);
        doc.setTextColor(...riskColor);
        doc.text(`Risk Assessment: ${predictionResult.overallRisk}`, 105, doc.lastAutoTable.finalY + 37, { align: "center" });

        // AI Recommendations
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text("Model Recommendations", 14, doc.lastAutoTable.finalY + 60);

        // Helper to strip ALL emojis and special characters for PDF compatibility
        const cleanText = (text) => {
            return text
                // Remove all emojis (comprehensive Unicode ranges)
                .replace(/[\u{1F600}-\u{1F64F}]/gu, '') // Emoticons
                .replace(/[\u{1F300}-\u{1F5FF}]/gu, '') // Misc Symbols and Pictographs
                .replace(/[\u{1F680}-\u{1F6FF}]/gu, '') // Transport and Map
                .replace(/[\u{1F1E0}-\u{1F1FF}]/gu, '') // Flags
                .replace(/[\u{2600}-\u{26FF}]/gu, '')   // Misc symbols
                .replace(/[\u{2700}-\u{27BF}]/gu, '')   // Dingbats
                .replace(/[\u{FE00}-\u{FE0F}]/gu, '')   // Variation Selectors
                .replace(/[\u{1F900}-\u{1F9FF}]/gu, '') // Supplemental Symbols
                .replace(/[\u{1FA00}-\u{1FA6F}]/gu, '') // Chess Symbols
                .replace(/[\u{1FA70}-\u{1FAFF}]/gu, '') // Symbols and Pictographs Extended-A
                // Remove specific problematic characters
                .replace(/[🚨⚠️✅🛡️🧪🍎💊🦠🍺🚬🏃]/g, '')
                .trim();
        };

        const recommendations = predictionResult.recommendations.map(rec => [cleanText(rec)]);

        autoTable(doc, {
            startY: doc.lastAutoTable.finalY + 65,
            body: recommendations,
            theme: 'grid', // 'grid' theme adds borders/columns
            styles: { fontSize: 10, cellPadding: 3, lineColor: [200, 200, 200], lineWidth: 0.1 },
            headStyles: { fillColor: [37, 99, 235], textColor: 255 },
            alternateRowStyles: { fillColor: [245, 247, 250] },
        });

        // Footer
        const date = new Date().toLocaleDateString();
        doc.setFontSize(8);
        doc.setTextColor(128, 128, 128);
        doc.text(`Report Generated: ${date} | Disclaimer: This is an automated screening report and not a medical diagnosis. Consult a doctor.`, 105, 290, { align: "center" });

        doc.save("HepaSense_Report.pdf");
    };

    // Prepare Data for Radar Chart
    const chartData = [
        { subject: 'Bilirubin', A: (parseFloat(formData.total_bilirubin) / 1.2) * 100, fullMark: 150 },
        { subject: 'Alk. Phos', A: (parseFloat(formData.alkaline_phosphotase) / 140) * 100, fullMark: 150 },
        { subject: 'ALT (SGPT)', A: (parseFloat(formData.alamine_aminotransferase) / 40) * 100, fullMark: 150 },
        { subject: 'AST (SGOT)', A: (parseFloat(formData.aspartate_aminotransferase) / 40) * 100, fullMark: 150 },
        { subject: 'Proteins', A: (parseFloat(formData.total_proteins) / 8.0) * 100, fullMark: 150 },
        { subject: 'Albumin', A: (parseFloat(formData.albumin) / 5.0) * 100, fullMark: 150 },
    ].map(item => ({ ...item, A: Math.min(item.A, 150) })); // Cap at 150 to prevent chart distortion

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-foreground">Analysis Results</h1>
                <Button className="bg-blue-600 text-white hover:bg-blue-700 shadow-md transition-all hover:scale-105" onClick={generatePDF}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF Report
                </Button>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
                {/* Left Column: Risk Alert & Predictions */}
                <div className="md:col-span-1 space-y-6">
                    <Alert className={`border-2 ${predictionResult?.overallRisk === 'High' ? 'border-red-500 bg-red-50 dark:bg-red-950/30' : 'Moderate' === predictionResult?.overallRisk ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950/30' : 'Submission' === predictionResult?.overallRisk?.split(' ')[0] ? 'border-red-600 bg-red-100 dark:bg-red-950' : 'border-green-500 bg-green-50 dark:bg-green-950/30'}`}>
                        <AlertCircle className={`h-6 w-6 ${predictionResult?.overallRisk?.includes('Submission') ? 'text-red-700' : predictionResult?.overallRisk === 'High' ? 'text-red-600' : predictionResult?.overallRisk === 'Moderate' ? 'text-yellow-600' : 'text-green-600'}`} />
                        <AlertDescription className="text-lg font-bold ml-2">
                            {predictionResult?.overallRisk} {predictionResult?.finalProbability !== undefined && `(${(predictionResult.finalProbability * 100).toFixed(1)}%)`}
                        </AlertDescription>
                    </Alert>

                    {/* Only show clinical models if NOT rejected */}
                    {/* Model Performance Stats */}
                    <Card className="bg-card border-dashed">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-green-600" /> Model Accuracy
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold text-foreground">~91.4%</div>
                            <p className="text-xs text-muted-foreground">Validated on Test Data</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-card/50 border-blue-200 dark:border-blue-900">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-blue-600 dark:text-blue-400 flex items-center gap-2">
                                <Activity className="w-4 h-4" /> Prediction Confidence
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold text-foreground">
                                {predictionResult?.finalProbability !== undefined ?
                                    (predictionResult.overallRisk === 'Low' || predictionResult.overallRisk === 'Moderate' ?
                                        ((1 - predictionResult.finalProbability) * 100).toFixed(1) :
                                        (predictionResult.finalProbability * 100).toFixed(1)
                                    ) + '%'
                                    : 'N/A'}
                            </div>
                            <p className="text-xs text-muted-foreground">Certainty of this result</p>
                        </CardContent>
                    </Card>


                </div>

                {/* Middle Column: Radar Chart */}
                <div className="md:col-span-2 space-y-6">
                    <Card className="min-h-[400px] flex flex-col justify-center items-center relative overflow-hidden">
                        <CardHeader className="absolute top-0 left-0 w-full z-10 bg-background/50 backdrop-blur-sm p-4 border-b">
                            <CardTitle className="flex items-center gap-2">
                                <Activity className="w-5 h-5 text-blue-500" />
                                Biomarker Analysis Radar
                            </CardTitle>
                            <CardDescription>
                                Comparing your levels (Blue) vs. Healthy Threshold (100)
                            </CardDescription>
                        </CardHeader>
                        <div className="w-full h-[350px] mt-12">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                                    <PolarGrid />
                                    <PolarAngleAxis dataKey="subject" tick={{ fill: 'currentColor', fontSize: 12 }} />
                                    <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} />
                                    <Radar
                                        name="Your Levels"
                                        dataKey="A"
                                        stroke="#2563eb"
                                        fill="#3b82f6"
                                        fillOpacity={0.6}
                                    />
                                    <RechartsTooltip />
                                    <Legend />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>


                </div>
            </div>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="text-xl">AI Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="space-y-3">
                        {predictionResult?.recommendations?.map((rec, i) => (
                            <li key={i} className="flex items-start space-x-3 text-muted-foreground">
                                <CheckCircle className="text-green-500 w-5 h-5 mt-0.5 flex-shrink-0" />
                                <span>{rec}</span>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>

            <div className="flex gap-4 justify-center mt-8">
                <Button variant="outline" size="lg" onClick={() => onNavigate('prediction')} className="px-8">
                    Start New Prediction Analysis
                </Button>
            </div>
        </div >
    );
};

const RecoveryPage = () => (
    <div className="p-8 max-w-4xl mx-auto">
        <h1 className="mt-4 text-2xl font-bold text-foreground mb-4">Recovery & Prevention Tips</h1>
        <div className="grid gap-6">
            <Card>
                <CardHeader><CardTitle>Healthy Diet</CardTitle></CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Maintain a balanced diet rich in fruits, vegetables, and whole grains. Reduce intake of processed foods, red meat, and sugary drinks.</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader><CardTitle>Regular Exercise</CardTitle></CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Aim for at least 150 minutes of moderate-intensity aerobic activity or 75 minutes of vigorous activity each week.</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader><CardTitle>Limit Alcohol & Smoking</CardTitle></CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Avoid excessive alcohol consumption and smoking, as they are major risk factors for liver disease.</p>
                </CardContent>
            </Card>
        </div>
    </div>
);

const ChatbotPage = ({ chatMessages, chatInput, setChatInput, handleChatSubmit, isTyping }) => {
    const messagesEndRef = useRef(null);
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };
    useEffect(scrollToBottom, [chatMessages, isTyping]);

    return (
        <div className="flex-1 p-4 max-w-3xl mx-auto w-full flex flex-col h-[calc(100vh-4rem)]">
            <Card className="flex-1 flex flex-col w-full">
                <CardHeader shadow="sm" className="border-b">
                    <CardTitle className="flex items-center gap-2">
                        <Brain className="w-5 h-5 text-blue-600" />
                        HepaSense AI Assistant
                    </CardTitle>
                    <CardDescription>Ask me about symptoms, prevention, or how this tool works.</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 overflow-auto p-4 space-y-4">
                    {chatMessages.map((m, i) => (
                        <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                            <div className={`p-3 rounded-lg text-sm max-w-[85%] shadow-sm ${m.role === 'user'
                                ? 'bg-blue-600 text-white'
                                : 'bg-muted text-foreground border'
                                }`}>
                                {m.content}
                            </div>
                            {/* Follow-up suggestions for the latest assistant message */}
                            {m.role === 'assistant' && m.followUp && i === chatMessages.length - 1 && (
                                <div className="flex flex-wrap gap-2 mt-3 animate-in fade-in slide-in-from-top-1">
                                    {m.followUp.map((q, idx) => (
                                        <Button
                                            key={idx}
                                            variant="outline"
                                            size="sm"
                                            className="text-xs h-8 bg-background hover:bg-accent text-muted-foreground hover:text-foreground border-dashed"
                                            onClick={() => handleChatSubmit(q)}
                                        >
                                            {q}
                                        </Button>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                    {isTyping && (
                        <div className="flex flex-col items-start">
                            <div className="bg-muted text-foreground p-3 rounded-lg text-sm border flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <span className="w-1.5 h-1.5 bg-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <span className="w-1.5 h-1.5 bg-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </CardContent>
                <div className="p-4 border-t flex gap-2 bg-card">
                    <Input
                        value={chatInput}
                        onChange={e => setChatInput(e.target.value)}
                        placeholder="Type your question about liver health..."
                        onKeyPress={(e) => e.key === 'Enter' && handleChatSubmit()}
                        disabled={isTyping}
                    />
                    <Button onClick={() => handleChatSubmit()} disabled={isTyping || !chatInput.trim()}>
                        <Send className="w-4 h-4" />
                    </Button>
                </div>
            </Card>
        </div>
    )
};

const EvaluationPage = () => (
    <div className="p-8 max-w-4xl mx-auto">
        <h1 className="mt-4 text-2xl font-bold text-foreground mb-2">Model Evaluation Metrics</h1>
        <p className="text-muted-foreground mb-6">Trained on Real Clinical Data - Custom India Liver Cancer Dataset</p>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card>
                <CardHeader><CardTitle>Accuracy</CardTitle></CardHeader>
                <CardContent>
                    <div className="text-4xl font-bold text-blue-600">99.0%</div>
                    <p className="text-muted-foreground mt-2">Test Accuracy</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader><CardTitle>ROC-AUC</CardTitle></CardHeader>
                <CardContent>
                    <div className="text-4xl font-bold text-green-600">0.994</div>
                    <p className="text-muted-foreground mt-2">Area Under Curve</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader><CardTitle>Training Data</CardTitle></CardHeader>
                <CardContent>
                    <div className="text-4xl font-bold text-purple-600">4,000</div>
                    <p className="text-muted-foreground mt-2">Real Patients</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader><CardTitle>Testing Data</CardTitle></CardHeader>
                <CardContent>
                    <div className="text-4xl font-bold text-orange-600">1,000</div>
                    <p className="text-muted-foreground mt-2">Unseen Patients</p>
                </CardContent>
            </Card>
        </div>

        <Card className="mb-8">
            <CardHeader><CardTitle>Detailed Classification Report</CardTitle></CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-muted text-muted-foreground font-medium">
                            <tr>
                                <th className="p-3">Class</th>
                                <th className="p-3">Precision</th>
                                <th className="p-3">Recall</th>
                                <th className="p-3">F1-Score</th>
                                <th className="p-3">Support</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            <tr>
                                <td className="p-3 font-medium">Healthy</td>
                                <td className="p-3">0.99</td>
                                <td className="p-3">0.99</td>
                                <td className="p-3">0.99</td>
                                <td className="p-3">498</td>
                            </tr>
                            <tr>
                                <td className="p-3 font-medium">Liver Disease</td>
                                <td className="p-3">0.99</td>
                                <td className="p-3">0.99</td>
                                <td className="p-3">0.99</td>
                                <td className="p-3">502</td>
                            </tr>
                            <tr className="bg-muted/30 font-semibold">
                                <td className="p-3">Weighted Avg</td>
                                <td className="p-3">0.99</td>
                                <td className="p-3">0.99</td>
                                <td className="p-3">0.99</td>
                                <td className="p-3">1,000</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>

        <Card className="mb-8">
            <CardHeader><CardTitle>Confusion Matrix</CardTitle></CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg text-center">
                        <div className="text-3xl font-bold text-green-600">495</div>
                        <p className="text-sm text-muted-foreground mt-1">True Negatives</p>
                        <p className="text-xs text-muted-foreground">(Healthy correctly identified)</p>
                    </div>
                    <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg text-center">
                        <div className="text-3xl font-bold text-orange-600">3</div>
                        <p className="text-sm text-muted-foreground mt-1">False Positives</p>
                        <p className="text-xs text-muted-foreground">(Healthy as Disease)</p>
                    </div>
                    <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg text-center">
                        <div className="text-3xl font-bold text-red-600">7</div>
                        <p className="text-sm text-muted-foreground mt-1">False Negatives</p>
                        <p className="text-xs text-muted-foreground">(Disease as Healthy)</p>
                    </div>
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-center">
                        <div className="text-3xl font-bold text-blue-600">495</div>
                        <p className="text-sm text-muted-foreground mt-1">True Positives</p>
                        <p className="text-xs text-muted-foreground">(Disease correctly identified)</p>
                    </div>
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader><CardTitle>Dataset Information</CardTitle></CardHeader>
            <CardContent>
                <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Source:</span>
                        <span className="font-medium">Custom India Liver Cancer Dataset</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Total Samples:</span>
                        <span className="font-medium">5,000 Real Clinical Records</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Features:</span>
                        <span className="font-medium">12 Clinical Parameters + 2 Lifestyle Factors</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Model Type:</span>
                        <span className="font-medium">Stacking Ensemble (RF + XGBoost + LightGBM + CatBoost)</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Data Type:</span>
                        <span className="font-medium text-green-600">✓ Real Clinical Data (Not Synthetic)</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Train/Test Split:</span>
                        <span className="font-medium">80% / 20% (Stratified)</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    </div>
);

const AboutPage = () => (
    <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative py-20 px-4 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
            <div className="max-w-4xl mx-auto text-center">
                <h1 className="text-4xl md:text-5xl font-extrabold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
                    Our Story
                </h1>
                <p className="text-2xl font-semibold text-foreground mb-4">
                    Pioneering the Future of Liver Health
                </p>
                <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                    We're on a mission to revolutionize how people monitor and understand their liver health through advanced machine learning technology.
                </p>
            </div>
        </section>

        {/* Mission Section */}
        <section className="py-16 px-4">
            <div className="max-w-4xl mx-auto">
                <h2 className="text-3xl font-bold mb-6 text-foreground">Our Mission</h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                    <p>
                        At HepaSense, we believe that accessible liver health monitoring is essential for preventative healthcare. Our mission is to provide cutting-edge AI-powered tools that help individuals detect potential liver issues early and take control of their health.
                    </p>
                    <p>
                        We're dedicated to making sophisticated liver cancer prediction accessible to everyone through advanced machine learning models. Through continuous innovation and refinement of our prediction algorithms, we strive to create technology that can detect abnormalities and potentially life-threatening conditions before they become emergencies.
                    </p>
                </div>
            </div>
        </section>

        {/* Core Values */}
        <section className="py-16 px-4 bg-muted/30">
            <div className="max-w-6xl mx-auto">
                <h2 className="text-3xl font-bold mb-12 text-center text-foreground">Core Values</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card className="text-center">
                        <CardHeader>
                            <Heart className="w-12 h-12 text-red-500 mx-auto mb-4" />
                            <CardTitle>Human-Centered</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">People's health is at the heart of everything we do.</p>
                        </CardContent>
                    </Card>
                    <Card className="text-center">
                        <CardHeader>
                            <Brain className="w-12 h-12 text-blue-500 mx-auto mb-4" />
                            <CardTitle>Scientific Excellence</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">Our technology is built on rigorous medical research.</p>
                        </CardContent>
                    </Card>
                    <Card className="text-center">
                        <CardHeader>
                            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                            <CardTitle>Transparency</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">We're open about how our technology works.</p>
                        </CardContent>
                    </Card>
                    <Card className="text-center">
                        <CardHeader>
                            <Heart className="w-12 h-12 text-purple-500 mx-auto mb-4" />
                            <CardTitle>Compassion</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">We understand liver health is deeply personal.</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>

        {/* Core Principles */}
        <section className="py-16 px-4">
            <div className="max-w-4xl mx-auto">
                <h2 className="text-3xl font-bold mb-8 text-foreground text-center">Core Principles</h2>
                <div className="space-y-6">
                    <div className="flex gap-4">
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-foreground">Innovation First</h3>
                            <p className="text-muted-foreground mt-2">
                                We continuously push the boundaries of what's possible with machine learning-based liver health monitoring. Our dedicated research explores new applications of predictive modeling to improve detection accuracy.
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                            <Activity className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-foreground">Evidence-Based</h3>
                            <p className="text-muted-foreground mt-2">
                                Every aspect of our technology is grounded in scientific research. We validate our prediction algorithms against medical datasets to ensure reliability.
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
                            <CheckCircle className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-foreground">User Empowerment</h3>
                            <p className="text-muted-foreground mt-2">
                                We believe in giving individuals the knowledge and tools to take control of their liver health. Our technology is designed to be intuitive and accessible, with clear explanations of findings.
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center">
                            <AlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-foreground">Early Detection</h3>
                            <p className="text-muted-foreground mt-2">
                                We're committed to the principle that early detection saves lives. Our technology is designed to identify subtle risk factors before they become critical, enabling timely intervention.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        {/* Technology Section */}
        <section className="py-16 px-4 bg-muted/30">
            <div className="max-w-4xl mx-auto">
                <h2 className="text-3xl font-bold mb-6 text-foreground">Our Technology</h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                    <p>
                        HepaSense's liver cancer prediction platform harnesses the power of advanced machine learning to analyze critical health biomarkers and predict potential liver cancer risks.
                    </p>
                    <p>
                        Our proprietary algorithms analyze biochemical markers including bilirubin levels, liver enzymes (ALT, AST), proteins, and lifestyle factors. The technology uses Random Forest and XGBoost models trained on thousands of clinical samples to identify patterns that might indicate potential issues.
                    </p>
                    <p>
                        What sets our technology apart is its accuracy and accessibility. With significant accuracy on test data, our dual-model system provides reliable predictions. The data is presented in an intuitive interface with clear explanations and actionable health recommendations.
                    </p>
                </div>
            </div>
        </section>

        {/* Results & Impact */}
        <section className="py-16 px-4">
            <div className="max-w-6xl mx-auto">
                <h2 className="text-3xl font-bold mb-12 text-center text-foreground">Results & Impact</h2>
                <div className="grid md:grid-cols-3 gap-8 text-center">
                    <Card>
                        <CardHeader>
                            <div className="text-5xl font-bold text-blue-600 mb-2">99.0%</div>
                            <CardTitle>Accuracy Rate</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">
                                Our ensemble model achieves exceptional 99% accuracy on 1,000 real patient test cases with 0.994 ROC-AUC score.
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <div className="text-5xl font-bold text-green-600 mb-2">5,000</div>
                            <CardTitle>Training Samples</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">
                                Trained on 5,000 real clinical patient records from India with comprehensive liver function tests and lifestyle factors.
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <div className="text-5xl font-bold text-purple-600 mb-2">12</div>
                            <CardTitle>Key Biomarkers</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">
                                Comprehensive analysis of 12 critical health indicators: liver enzymes, bilirubin, proteins, and lifestyle factors.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>

        {/* Developer Section */}
        <section className="py-16 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-slate-900 dark:to-slate-800 rounded-2xl p-8 md:p-12 text-center border">
                    <div className="mb-6">
                        <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center shadow-lg">
                            <span className="text-4xl font-bold text-white">P</span>
                        </div>
                        <h3 className="text-3xl font-bold text-foreground mb-2">Developed by Pradeep</h3>
                        <p className="text-xl text-blue-600 dark:text-blue-400 font-bold mb-4">Web Developer</p>
                    </div>
                    <div className="max-w-3xl mx-auto space-y-6 text-muted-foreground">
                        <div className="bg-background/50 p-6 rounded-xl border border-dashed">
                            <p className="italic text-lg font-medium text-foreground mb-4">
                                "Innovation is the heartbeat of progress - taking the journey from imagination to transformation"
                            </p>
                        </div>
                        <p className="text-lg">
                            I built this platform as my <strong>Major Project</strong>, driven by the goal of making sophisticated health technology accessible to everyone.
                        </p>
                        <p className="text-lg">
                            With a strong focus on <strong>Good UI/UX</strong>, I designed the interface to be intuitive, engaging, and easy to navigate, ensuring that users can understand their health data without confusion. This project combines my passion for Web Development with the power of Machine Learning.
                        </p>
                    </div>
                </div>
            </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 px-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
            <div className="max-w-4xl mx-auto text-center">
                <h2 className="text-3xl md:text-4xl font-bold mb-6">
                    Join Us in Revolutionizing Liver Health Monitoring
                </h2>
                <p className="text-xl mb-8 opacity-90">
                    Learn more about our innovative machine learning-based liver cancer prediction technology and how it can help you monitor your health.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <p className="text-xl font-semibold opacity-90">Contact Us to learn more</p>
                </div>
            </div>
        </section>
    </div>
);

// --- Main Component ---

const LiverCancerPredictionApp = () => {
    const [currentPage, setCurrentPage] = useState('landing');
    const [predictionResult, setPredictionResult] = useState(null);
    const [chatMessages, setChatMessages] = useState([
        { role: 'assistant', content: 'Hello! I am here to help you understand liver cancer prediction, answer your questions, and provide guidance. How can I assist you today?' }
    ]);
    const [chatInput, setChatInput] = useState('');
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    // Updated fields to match the Python model inputs
    const [formData, setFormData] = useState({
        age: '45',
        gender: 'Male',
        total_bilirubin: '1.2',
        direct_bilirubin: '0.5',
        alkaline_phosphotase: '200',
        alamine_aminotransferase: '35', // ALT
        aspartate_aminotransferase: '40', // AST
        total_proteins: '6.5',
        albumin: '3.5',
        albumin_and_globulin_ratio: '1.0',
        alcohol_consumption: 'No',
        smoking: 'No',
        hbv: 'No',
        hcv: 'No'
    });

    const handlePrediction = async () => {
        setLoading(true);
        try {
            const submitData = new FormData();
            submitData.append('age', parseInt(formData.age));
            submitData.append('gender', formData.gender);
            submitData.append('total_bilirubin', parseFloat(formData.total_bilirubin));
            submitData.append('direct_bilirubin', parseFloat(formData.direct_bilirubin));
            submitData.append('alkaline_phosphotase', parseFloat(formData.alkaline_phosphotase));
            submitData.append('alamine_aminotransferase', parseFloat(formData.alamine_aminotransferase));
            submitData.append('aspartate_aminotransferase', parseFloat(formData.aspartate_aminotransferase));
            submitData.append('total_proteins', parseFloat(formData.total_proteins));
            submitData.append('albumin', parseFloat(formData.albumin));
            submitData.append('albumin_and_globulin_ratio', parseFloat(formData.albumin_and_globulin_ratio));
            submitData.append('alcohol_consumption', formData.alcohol_consumption);
            submitData.append('smoking', formData.smoking);
            submitData.append('hbv', formData.hbv);
            submitData.append('hcv', formData.hcv);

            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8005';
            const response = await fetch(`${API_URL}/predict`, {
                method: 'POST',
                body: submitData, // Browser sets Content-Type (multipart/form-data) automatically
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || 'Prediction failed');
            }

            const result = await response.json();
            setPredictionResult(result);
            setCurrentPage('results');
        } catch (error) {
            console.error('Error:', error);
            alert(`Failed to get prediction: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const [isChatTyping, setIsChatTyping] = useState(false);
    const chatbot = useMemo(() => createChatbot(), []);

    const handleChatSubmit = async (e, textOverride = null) => {
        if (e) e.preventDefault();
        const text = textOverride || chatInput;
        if (!text.trim()) return;

        const userMessage = { role: 'user', content: text };
        setChatMessages(prev => [...prev, userMessage]);
        setChatInput('');
        setIsChatTyping(true);

        try {
            const { response, followUp } = await chatbot.generateResponse(text);
            setChatMessages(prev => [
                ...prev,
                { role: 'assistant', content: response, followUp }
            ]);
        } catch (error) {
            console.error("Chat error:", error);
            setChatMessages(prev => [
                ...prev,
                { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }
            ]);
        } finally {
            setIsChatTyping(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar currentPage={currentPage} onNavigate={setCurrentPage} />
            <main className="flex-1 transition-all duration-300">
                {currentPage === 'landing' && <LandingPage onNavigate={setCurrentPage} />}
                {currentPage === 'prediction' && (
                    <PredictionPage
                        formData={formData}
                        setFormData={setFormData}
                        handlePrediction={handlePrediction}
                        loading={loading}
                        onNavigate={setCurrentPage}
                    />
                )}
                {currentPage === 'results' && (
                    <ResultsPage
                        predictionResult={predictionResult}
                        formData={formData}
                        onNavigate={setCurrentPage}
                    />
                )}
                {currentPage === 'recovery' && <RecoveryPage onNavigate={setCurrentPage} />}
                {currentPage === 'chatbot' && (
                    <ChatbotPage
                        chatMessages={chatMessages}
                        chatInput={chatInput}
                        setChatInput={setChatInput}
                        handleChatSubmit={handleChatSubmit}
                        isTyping={isChatTyping}
                        onNavigate={setCurrentPage}
                    />
                )}
                {currentPage === 'evaluation' && <EvaluationPage onNavigate={setCurrentPage} />}
                {currentPage === 'about' && <AboutPage />}
            </main>

            {/* Floating Chat Widget */}
            <FloatingChatWidget
                isOpen={isChatOpen}
                onToggle={() => setIsChatOpen(!isChatOpen)}
                chatMessages={chatMessages}
                chatInput={chatInput}
                setChatInput={setChatInput}
                handleChatSubmit={handleChatSubmit}
                isTyping={isChatTyping}
            />
        </div>
    );
};

export default LiverCancerPredictionApp;
