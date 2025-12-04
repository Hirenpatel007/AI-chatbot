import OpenAI from 'openai';
import openai, { config } from '../config/openai.js';

// Helper to get client
const getClient = (options = {}) => {
  if (options.apiKey) {
    return new OpenAI({ apiKey: options.apiKey });
  }
  return openai;
};

export const llmService = {
  // Generate AI response with context
  async generateResponse(userMessage, relevantChunks = [], conversationHistory = [], options = {}) {
    try {
      const client = getClient(options);
      const model = options.model || config.model;

      // Build context from relevant chunks
      let context = '';
      if (relevantChunks.length > 0) {
        context = relevantChunks
          .map((chunk, i) => `[Source ${i + 1}: ${chunk.filename}]\n${chunk.content}`)
          .join('\n\n---\n\n');
      }

      // Build messages array
      const messages = [
        {
          role: 'system',
          content: `You are Hari AI, a helpful and intelligent assistant. You provide accurate, helpful responses.

${context ? `Use the following context to answer questions when relevant:

<context>
${context}
</context>

Guidelines:
- Use the provided context when it's relevant to the question
- If the context doesn't contain relevant information, use your general knowledge
- Always be helpful and accurate
- Format responses with markdown when appropriate
- Cite sources when using information from the context` : 'Answer questions helpfully and accurately.'}`,
        },
      ];

      // Add conversation history
      for (const msg of conversationHistory.slice(-6)) {
        messages.push({
          role: msg.role,
          content: msg.content,
        });
      }

      // Add current user message
      messages.push({
        role: 'user',
        content: userMessage,
      });

      // Generate response
      const response = await client.chat.completions.create({
        model: model,
        messages,
        max_tokens: config.maxTokens,
        temperature: config.temperature,
      });

      return response.choices[0].message.content;
    } catch (error) {
      console.error('LLM Error:', error);
      throw new Error(`Failed to generate response: ${error.message}`);
    }
  },

  // Generate embeddings
  async generateEmbedding(text, options = {}) {
    try {
      const client = getClient(options);
      const response = await client.embeddings.create({
        model: config.embeddingModel,
        input: text,
      });

      return response.data[0].embedding;
    } catch (error) {
      console.error('Embedding Error:', error);
      throw new Error(`Failed to generate embedding: ${error.message}`);
    }
  },
};
