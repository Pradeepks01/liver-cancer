import { CHAT_RULES } from "./seed-data";
import { fuzzyMatch } from "./utils";
import { generateGeminiResponse } from "./gemini";

export class ChatbotEngine {
    constructor() {
        this.rules = CHAT_RULES;
        this.useGemini = false; // Temporarily disabled - using reliable rule-based system
        this.conversationHistory = [];
    }

    /**
     * Process user input and generate a response using Gemini AI or rule-based matching
     */
    async generateResponse(userMessage) {
        // Add to conversation history
        this.conversationHistory.push({ role: "user", content: userMessage });

        // Try Gemini AI first if enabled
        if (this.useGemini) {
            try {
                const geminiResponse = await generateGeminiResponse(this.conversationHistory);

                // Check if it's a demo mode response (no API key)
                if (!geminiResponse.includes("demo mode")) {
                    this.conversationHistory.push({ role: "assistant", content: geminiResponse });

                    // Generate smart follow-ups based on topic
                    const followUps = this.generateSmartFollowUps(userMessage, geminiResponse);

                    return {
                        response: geminiResponse,
                        followUp: followUps,
                    };
                } else {
                    // If demo mode, fall back to rules
                    console.log("Gemini in demo mode, using rule-based fallback");
                    this.useGemini = false; // Disable for future requests
                }
            } catch (error) {
                console.error("Gemini API failed, falling back to rules:", error);
                this.useGemini = false; // Disable for future requests
            }
        }

        // Fallback to rule-based matching
        await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 1000));

        const matchedRule = this.rules.find((rule) => fuzzyMatch(userMessage, rule.keywords));

        if (matchedRule) {
            return {
                response: matchedRule.response,
                followUp: matchedRule.followUp,
            };
        }

        // Ultimate fallback
        return {
            response: `I'm learning about "${userMessage.slice(0, 30)}..." - this is an interesting topic! Try asking me about:\n\n• Common symptoms\n• Prevention tips\n• Alcohol and Smoking risks\n• What is Bilirubin?\n• How the AI model works\n\nWhat would you like to know?`,
            followUp: ["What are the symptoms?", "How to prevent liver cancer?", "Explain Bilirubin"],
        };
    }

    /**
     * Generate contextual follow-up questions based on the conversation
     */
    generateSmartFollowUps(userMessage, response) {
        const lowerMsg = userMessage.toLowerCase();
        const lowerResp = response.toLowerCase();

        // Topic-based follow-ups
        if (lowerMsg.includes("symptom") || lowerResp.includes("symptom")) {
            return ["What causes these symptoms?", "How to prevent liver cancer?", "When should I see a doctor?"];
        }
        if (lowerMsg.includes("prevent") || lowerResp.includes("prevent")) {
            return ["What are risk factors?", "Tell me about diet", "Is exercise important?"];
        }
        if (lowerMsg.includes("bilirubin") || lowerResp.includes("bilirubin")) {
            return ["What is Albumin?", "Explain liver enzymes", "What causes high bilirubin?"];
        }
        if (lowerMsg.includes("alcohol") || lowerResp.includes("alcohol")) {
            return ["What about smoking?", "How much alcohol is safe?", "Can liver damage be reversed?"];
        }
        if (lowerMsg.includes("treatment") || lowerResp.includes("treatment")) {
            return ["What are survival rates?", "Tell me about early detection", "What is chemotherapy?"];
        }

        // Default follow-ups
        return ["Tell me more", "What are the symptoms?", "How can I prevent it?"];
    }
}

export function createChatbot() {
    return new ChatbotEngine();
}
