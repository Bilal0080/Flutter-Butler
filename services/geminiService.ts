import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { MODEL_NAME, SYSTEM_INSTRUCTION } from '../constants';
import { Message, Role } from '../types';

let chatSession: Chat | null = null;
let genAI: GoogleGenAI | null = null;

export const initializeGemini = () => {
  if (!process.env.API_KEY) {
    console.error("API_KEY is missing from environment variables.");
    return;
  }
  genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const getChatSession = (): Chat => {
  if (!genAI) {
    initializeGemini();
  }
  
  if (!genAI) {
    throw new Error("Failed to initialize GoogleGenAI. Check API Key.");
  }

  if (!chatSession) {
    chatSession = genAI.chats.create({
      model: MODEL_NAME,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.2, // Lower temperature for more precise code generation
        maxOutputTokens: 8192, // High limit for long code blocks
      },
    });
  }
  return chatSession;
};

export const sendMessageStream = async (
  message: string,
  onChunk: (text: string) => void
): Promise<string> => {
  try {
    const session = getChatSession();
    const result = await session.sendMessageStream({ message });
    let fullText = "";

    for await (const chunk of result) {
      const c = chunk as GenerateContentResponse;
      const text = c.text;
      if (text) {
        fullText += text;
        onChunk(fullText);
      }
    }
    return fullText;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    let errorMessage = "An unexpected error occurred while communicating with Gemini.";
    
    if (error instanceof Error) {
      const msg = error.message;
      if (msg.includes("401") || msg.includes("403") || msg.toLowerCase().includes("api key")) {
        errorMessage = "Authentication failed. Please check your Google Gemini API key.";
      } else if (msg.includes("429")) {
        errorMessage = "Rate limit exceeded. Please wait a moment before trying again.";
      } else if (msg.includes("503") || msg.includes("500")) {
        errorMessage = "The AI service is currently unavailable. Please try again later.";
      } else if (msg.toLowerCase().includes("safety") || msg.toLowerCase().includes("blocked")) {
        errorMessage = "The response was blocked due to safety settings.";
      } else {
        errorMessage = msg;
      }
    }
    
    throw new Error(errorMessage);
  }
};

export const resetChat = () => {
  chatSession = null;
};