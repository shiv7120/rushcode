import { config } from 'dotenv';
config();

import '@/ai/flows/process-crowdsourced-receipt.ts';
import '@/ai/flows/suggest-cheaper-medication-alternatives.ts';