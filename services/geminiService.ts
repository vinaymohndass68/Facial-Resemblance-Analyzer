import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisResult } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = (base64Data: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64Data,
      mimeType,
    },
  };
};

export const analyzeResemblance = async (
  image1: { base64: string; mimeType: string },
  image2: { base64: string; mimeType: string }
): Promise<AnalysisResult> => {
  try {
    const imagePart1 = fileToGenerativePart(image1.base64, image1.mimeType);
    const imagePart2 = fileToGenerativePart(image2.base64, image2.mimeType);

    const prompt = `
      Analyze and compare the facial features of the two individuals in these images. 
      Keep in mind that the images could be of the same person at different ages.
      
      Your task is to provide:
      1. An overall resemblance percentage.
      2. A brief, one-sentence overall explanation for your score.
      3. A detailed analysis of four key facial features (e.g., Eyes, Nose, Mouth, Jawline). For each feature, provide a concise one-sentence comparison.

      Focus on underlying facial structure rather than superficial age-related changes (e.g., wrinkles or hair color).
      - A score of 100% means they are identical or highly likely to be the same person.
      - A score of 0% means they have absolutely no facial resemblance.

      Calculate the percentage based on key, persistent facial features.
      Return the result in the specified JSON format.
    `;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
          parts: [imagePart1, imagePart2, { text: prompt }],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            percentage: {
              type: Type.NUMBER,
              description: "The overall facial resemblance percentage, as an integer between 0 and 100."
            },
            explanation: {
              type: Type.STRING,
              description: "A brief, one-sentence explanation for the overall resemblance score."
            },
            featureAnalysis: {
                type: Type.ARRAY,
                description: "A detailed breakdown of comparisons for individual facial features.",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        feature: {
                            type: Type.STRING,
                            description: "The name of the facial feature being compared (e.g., 'Eyes', 'Nose')."
                        },
                        analysis: {
                            type: Type.STRING,
                            description: "A concise, one-sentence analysis of the feature's resemblance."
                        }
                    },
                    required: ["feature", "analysis"]
                }
            }
          },
          required: ["percentage", "explanation", "featureAnalysis"]
        }
      }
    });

    const resultText = response.text.trim();
    const resultJson = JSON.parse(resultText);
    
    // Clamp the percentage between 0 and 100
    const clampedPercentage = Math.max(0, Math.min(100, Math.round(resultJson.percentage)));

    return {
      percentage: clampedPercentage,
      explanation: resultJson.explanation,
      featureAnalysis: resultJson.featureAnalysis || []
    };

  } catch (error) {
    console.error("Error analyzing resemblance:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to analyze images: ${error.message}`);
    }
    throw new Error("An unknown error occurred during analysis.");
  }
};
