import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

/**
 * Genkit configuration for the application.
 * Note: Requires GOOGLE_GENAI_API_KEY to be set in your environment (.env file).
 */
export const ai = genkit({
  plugins: [googleAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY })],
  model: 'googleai/gemini-2.0-flash', // Using stable model name
});
