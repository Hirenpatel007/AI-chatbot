import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

// Validate API key
if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY is required');
}

// Create OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Configuration
export const config = {
  model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  embeddingModel: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small',
  maxTokens: 2000,
  temperature: 0.7,
};

export default openai;