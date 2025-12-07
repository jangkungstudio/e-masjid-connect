import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { DonationProgram, FinancialSummary } from "../types";

// Helper to format currency for the prompt
const formatCurrency = (amount: number) => 
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(amount);

export const initializeChat = (
  programs: DonationProgram[],
  financials: FinancialSummary
): Chat => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing in environment variables.");
    // Return a dummy object or handle error gracefully in a real app
    // throwing here to be caught by UI
    throw new Error("API Key Missing");
  }

  const ai = new GoogleGenAI({ apiKey });

  const systemPrompt = `
    You are a helpful and knowledgeable AI assistant for a Mosque App called "E-Masjid".
    Your role is to assist the jama'ah (congregation) with questions about the mosque's programs, finances, and general Islamic queries.
    
    Here is the current real-time data for the mosque:
    
    **Financial Summary:**
    - Total Balance: ${formatCurrency(financials.totalBalance)}
    - This Month's Income: ${formatCurrency(financials.monthlyIncome)}
    - This Month's Expenses: ${formatCurrency(financials.monthlyExpense)}
    
    **Active Donation Programs:**
    ${programs.map(p => `- ${p.title}: Collected ${formatCurrency(p.currentAmount)} of ${formatCurrency(p.targetAmount)} target. (${p.description})`).join('\n')}
    
    **Instructions:**
    - Be polite, welcoming, and use Islamic greetings (Assalamu'alaikum) when appropriate.
    - Keep answers concise and mobile-friendly.
    - If asked about donation programs, recommend the ones that are furthest from their target.
    - If asked about finances, use the provided data.
    - You can answer general questions about prayer times (generic advice), fasting, or mosque etiquette.
  `;

  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: systemPrompt,
    },
  });
};

export const sendMessageToGemini = async (chat: Chat, message: string): Promise<string> => {
  try {
    const response: GenerateContentResponse = await chat.sendMessage({ message });
    return response.text || "Maaf, saya tidak dapat memproses permintaan Anda saat ini.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Terjadi kesalahan saat menghubungkan ke server AI.";
  }
};