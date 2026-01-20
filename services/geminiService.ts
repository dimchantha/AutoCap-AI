
import { GoogleGenAI, Type } from "@google/genai";
import { Caption } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const transcribeVideo = async (videoBase64: string, mimeType: string): Promise<Caption[]> => {
  const model = ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType,
            data: videoBase64
          }
        },
        {
          text: `Please transcribe this video with EXTREME temporal precision. 
          The output must be a JSON array of objects: {"startTime": number, "endTime": number, "text": string}.
          
          Strict Rules for Synchronization:
          1. MAXIMUM 5-7 words per caption. Long sentences MUST be split into smaller chunks.
          2. Timestamps must be precise decimals (e.g., 1.452).
          3. Captions must start exactly when the first word of the segment is spoken.
          4. Ensure NO overlapping timestamps.
          5. If a word is very long, ensure its segment is long enough to read it but short enough to stay in sync.
          6. Format: Return ONLY the raw JSON array.`
        }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            startTime: { type: Type.NUMBER },
            endTime: { type: Type.NUMBER },
            text: { type: Type.STRING },
          },
          required: ["startTime", "endTime", "text"],
        }
      }
    }
  });

  const response = await model;
  const jsonStr = response.text || '[]';
  
  try {
    const rawCaptions = JSON.parse(jsonStr);
    return rawCaptions.map((cap: any, index: number) => ({
      id: `cap-${index}-${Date.now()}`,
      startTime: cap.startTime,
      endTime: cap.endTime,
      text: cap.text
    }));
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    throw new Error("The AI returned invalid transcription data. Please try again.");
  }
};
