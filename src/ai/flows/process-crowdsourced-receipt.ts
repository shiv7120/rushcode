'use server';
/**
 * @fileOverview This file implements a Genkit flow for processing crowdsourced pharmacy receipts.
 * It extracts medication details, dosage, price, and quantity from an uploaded photo of a receipt.
 *
 * - processCrowdsourcedReceipt - An exported function to initiate the receipt processing flow.
 * - ProcessCrowdsourcedReceiptInput - The input type for the processCrowdsourcedReceipt function.
 * - ProcessCrowdsourcedReceiptOutput - The return type for the processCrowdsourcedReceipt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProcessCrowdsourcedReceiptInputSchema = z.object({
  receiptPhotoDataUri: z
    .string()
    .describe(
      "A photo of a pharmacy receipt, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ProcessCrowdsourcedReceiptInput = z.infer<
  typeof ProcessCrowdsourcedReceiptInputSchema
>;

const MedicationDetailSchema = z.object({
  medicationName: z.string().describe('The name of the medication.'),
  dosage:
    z.string().describe('The dosage of the medication (e.g., "500mg", "10ml", "2 tablets").'),
  price: z.number().describe('The price of the medication (numerical value only, e.g. 1722.16).'),
  quantity:
    z.number().int().describe('The quantity of the medication as an integer (e.g., 30 for 30 pills, 1 for 1 bottle).'),
});

const ProcessCrowdsourcedReceiptOutputSchema = z.object({
  medicationDetails:
    z.array(MedicationDetailSchema).describe('An array of extracted medication details from the receipt.'),
});
export type ProcessCrowdsourcedReceiptOutput = z.infer<
  typeof ProcessCrowdsourcedReceiptOutputSchema
>;

export async function processCrowdsourcedReceipt(
  input: ProcessCrowdsourcedReceiptInput
): Promise<ProcessCrowdsourcedReceiptOutput> {
  return processCrowdsourcedReceiptFlow(input);
}

const processReceiptPrompt = ai.definePrompt({
  name: 'processReceiptPrompt',
  input: {schema: ProcessCrowdsourcedReceiptInputSchema},
  output: {schema: ProcessCrowdsourcedReceiptOutputSchema},
  prompt: `You are an expert at extracting information from pharmacy receipts for a community database in Lucknow.
Analyze the provided photo of a pharmacy receipt.

CRITICAL EXTRACTION RULES:
1. Medication Name: Extract the brand or generic name (e.g., Metformin, Lipitor, Amoxicillin).
2. Dosage: Extract the strength (e.g., 500mg, 10mg/ml).
3. Price: Extract the numeric price ONLY. Strip currency symbols like ₹ or $. (e.g. for ₹1,722.16 return 1722.16).
4. Quantity: Extract the numeric quantity ONLY. Strip units like "Tabs", "Pills", "Bottles". (e.g. for "30 Tabs" return 30).

DATA INTEGRITY:
Only include items in the medicationDetails array where you can identify ALL four fields clearly. If a line item is partially unreadable, omit that specific item from the array.

Receipt Photo: {{media url=receiptPhotoDataUri}}`,
});

const processCrowdsourcedReceiptFlow = ai.defineFlow(
  {
    name: 'processCrowdsourcedReceiptFlow',
    inputSchema: ProcessCrowdsourcedReceiptInputSchema,
    outputSchema: ProcessCrowdsourcedReceiptOutputSchema,
  },
  async input => {
    const {output} = await processReceiptPrompt(input);
    if (!output) {
      throw new Error('Failed to extract medication details from the receipt.');
    }
    return output;
  }
);
