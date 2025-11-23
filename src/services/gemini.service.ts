import { Injectable } from '@angular/core';
import { GoogleGenAI, Type, SchemaType } from '@google/genai';

export interface Recipe {
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  prepTime: string;
  calories: number;
  dietaryTags: string[];
  foundIngredients: string[];
  missingIngredients: string[];
  steps: string[];
}

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env['API_KEY'] });
  }

  async analyzeFridge(imageBase64: string, mimeType: string): Promise<Recipe[]> {
    const schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          difficulty: { type: Type.STRING, enum: ['Easy', 'Medium', 'Hard'] },
          prepTime: { type: Type.STRING },
          calories: { type: Type.INTEGER },
          dietaryTags: { type: Type.ARRAY, items: { type: Type.STRING } },
          foundIngredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          missingIngredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          steps: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ['title', 'description', 'difficulty', 'prepTime', 'calories', 'dietaryTags', 'steps']
      }
    };

    const prompt = `
      Analyze this image of a fridge or food ingredients.
      Identify the visible ingredients.
      Suggest 5 diverse recipes that can be made primarily with these ingredients.
      Be creative but realistic.
      For each recipe:
      - Estimate calories and prep time.
      - Rate difficulty.
      - List ingredients found in the image.
      - List ESSENTIAL missing ingredients needed to complete the dish.
      - Provide clear, step-by-step cooking instructions.
      - Tag with dietary info (e.g., Vegetarian, Keto, Gluten-Free, High-Protein).
    `;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            { inlineData: { mimeType, data: imageBase64 } },
            { text: prompt }
          ]
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: schema,
          systemInstruction: "You are a world-class culinary chef and nutritionist helping home cooks.",
          temperature: 0.4 
        }
      });

      if (response.text) {
        return JSON.parse(response.text) as Recipe[];
      }
      return [];
    } catch (error) {
      console.error('Gemini Analysis Error:', error);
      throw error;
    }
  }
}