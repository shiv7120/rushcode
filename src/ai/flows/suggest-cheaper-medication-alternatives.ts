'use server';
/**
 * @fileOverview A Genkit flow for suggesting cheaper medication alternatives.
 *
 * - suggestCheaperMedicationAlternatives - A function that handles the suggestion process for cheaper medication alternatives.
 * - MedicationAlternativeInput - The input type for the suggestCheaperMedicationAlternatives function.
 * - MedicationAlternativeOutput - The return type for the suggestCheaperMedicationAlternatives function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Input Schema
const MedicationAlternativeInputSchema = z.object({
  medicationName: z.string().describe('The name of the medication being searched for.'),
  dosage: z.string().describe('The dosage of the medication being searched for (e.g., "10mg", "250mg/5ml").'),
  userLocation: z.object({
    latitude: z.number().describe('The latitude of the user\'s current location.'),
    longitude: z.number().describe('The longitude of the user\'s current location.'),
  }).describe('The user\'s current geographic location.'),
  availablePharmacies: z.array(z.object({
    pharmacyName: z.string().describe('The name of the pharmacy.'),
    distance: z.number().describe('The distance to the pharmacy in kilometers.'),
    medications: z.array(z.object({
      name: z.string().describe('The name of the medication.'),
      type: z.enum(['brand', 'generic', 'equivalent']).describe('The type of medication (brand, generic, or therapeutic equivalent).'),
      price: z.number().describe('The price of the medication at this pharmacy.'),
      dosage: z.string().describe('The dosage of the medication (e.g., "10mg", "250mg/5ml").'),
    })).describe('A list of medications available at this pharmacy with their details.'),
  })).describe('A list of nearby pharmacies with their available medications and prices.'),
});
export type MedicationAlternativeInput = z.infer<typeof MedicationAlternativeInputSchema>;

// Output Schema
const MedicationAlternativeOutputSchema = z.object({
  alternatives: z.array(z.object({
    alternativeName: z.string().describe('The name of the suggested cheaper medication alternative.'),
    alternativeType: z.enum(['generic', 'equivalent']).describe('The type of the suggested alternative (generic or therapeutic equivalent).'),
    suggestedPharmacy: z.string().describe('The name of the pharmacy where this alternative is available.'),
    price: z.number().describe('The price of the alternative at the suggested pharmacy.'),
    distanceToPharmacy: z.number().describe('The distance to the suggested pharmacy in kilometers.'),
    reasonForSuggestion: z.string().describe('A brief explanation why this alternative is suggested (e.g., "generic version", "therapeutically equivalent and lower cost").'),
  })).describe('A list of suggested cheaper medication alternatives.'),
}).describe('Suggestions for cheaper medication alternatives based on the input criteria.');
export type MedicationAlternativeOutput = z.infer<typeof MedicationAlternativeOutputSchema>;

export async function suggestCheaperMedicationAlternatives(
  input: MedicationAlternativeInput
): Promise<MedicationAlternativeOutput> {
  return suggestCheaperMedicationAlternativesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestCheaperMedicationAlternativesPrompt',
  input: { schema: MedicationAlternativeInputSchema },
  output: { schema: MedicationAlternativeOutputSchema },
  prompt: `You are an expert pharmaceutical assistant. Your task is to analyze the provided medication search details and a list of available medications at nearby pharmacies.\nBased on the user's requested medication (name and dosage), identify and suggest cheaper alternatives. These alternatives can be:\n1. A generic version of the requested brand-name medication.\n2. A therapeutically equivalent medication that is generally cheaper.\n\nConsider the user's location and the distance to pharmacies when making suggestions, but prioritize cost-effectiveness.\nFor each suggestion, provide the alternative medication's name, its type (generic or equivalent), the pharmacy where it's available, its price, the distance to that pharmacy, and a clear, concise reason for the suggestion.\n\nIf no cheaper alternatives are found for the exact medication or a therapeutically equivalent, state that no cheaper alternatives were found and include an empty alternatives array.\n\nUser's requested medication: {{{medicationName}}} (Dosage: {{{dosage}}})\nUser's approximate location (latitude: {{{userLocation.latitude}}}, longitude: {{{userLocation.longitude}}})\n\nAvailable Pharmacies and their medications:\n{{#each availablePharmacies}}\n  Pharmacy Name: {{{pharmacyName}}} (Distance: {{{distance}}} km)\n  Medications:\n  {{#each medications}}\n    - Name: {{{name}}}, Type: {{{type}}}, Dosage: {{{dosage}}}, Price: \${{{price}}}\n  {{/each}}\n{{/each}}\n\nPlease provide your suggestions in the specified JSON format. Ensure all fields are populated accurately. If no alternatives are found, return an empty array for 'alternatives'.`,
});

const suggestCheaperMedicationAlternativesFlow = ai.defineFlow(
  {
    name: 'suggestCheaperMedicationAlternativesFlow',
    inputSchema: MedicationAlternativeInputSchema,
    outputSchema: MedicationAlternativeOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
