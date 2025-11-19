import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { ChatMessage, GroundingSource } from "../types";

// Initialize the AI client
// NOTE: In a real app, ensure process.env.API_KEY is set in your environment variables.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_FLASH = 'gemini-2.5-flash';
// Use 'gemini-2.5-flash-latest' or a specific preview if needed for latest search features, 
// but 'gemini-2.5-flash' is the standard recommendation.

/**
 * Converts a Base64 string to the format expected by the SDK inlineData.
 */
const base64ToPart = (base64Data: string, mimeType: string) => {
  // Remove the data URL prefix if present (e.g., "data:image/png;base64,")
  const rawBase64 = base64Data.split(',')[1] || base64Data;
  return {
    inlineData: {
      mimeType,
      data: rawBase64,
    },
  };
};

/**
 * Streams a chat response.
 */
export const streamChatResponse = async (
  history: ChatMessage[],
  newMessage: string,
  onChunk: (text: string) => void
): Promise<string> => {
  
  // Transform app history to SDK history format
  // We filter out the very last message which is the one we are about to send separately
  // or we can just start a fresh chat each time with history if we want to remain stateless,
  // but `ai.chats.create` is better for maintaining context.
  
  const chatHistory = history
    .slice(0, -1) // Exclude the current user message which we will send via sendMessageStream
    .filter(msg => !msg.image) // Filter out complex multimodal messages for simple chat context if needed, or handle them
    .map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    }));

  const chat: Chat = ai.chats.create({
    model: MODEL_FLASH,
    history: chatHistory,
  });

  const resultStream = await chat.sendMessageStream({ message: newMessage });

  let fullText = '';
  for await (const chunk of resultStream) {
    const c = chunk as GenerateContentResponse;
    const text = c.text || '';
    fullText += text;
    onChunk(fullText);
  }

  return fullText;
};

/**
 * Generates content with an image (Vision).
 */
export const generateVisionResponse = async (
  prompt: string,
  imageBase64: string,
  mimeType: string = 'image/png'
): Promise<string> => {
  const imagePart = base64ToPart(imageBase64, mimeType);
  const textPart = { text: prompt };

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: MODEL_FLASH,
    contents: { parts: [imagePart, textPart] },
  });

  return response.text || "No response text generated.";
};

/**
 * Generates content with Google Search Grounding.
 */
export const generateSearchResponse = async (
  prompt: string
): Promise<{ text: string; sources: GroundingSource[] }> => {
  const response = await ai.models.generateContent({
    model: MODEL_FLASH,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const text = response.text || "";
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

  const sources: GroundingSource[] = chunks
    .map((chunk: any) => {
      if (chunk.web) {
        return { uri: chunk.web.uri, title: chunk.web.title };
      }
      return null;
    })
    .filter((source: any): source is GroundingSource => source !== null);

  return { text, sources };
};
