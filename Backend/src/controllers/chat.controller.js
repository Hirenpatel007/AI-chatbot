import { v4 as uuidv4 } from 'uuid';
import pool from '../config/db.js';
import { llmService } from '../../Src/services/llm.service.js';
import { ragService } from '../../Src/services/rag.service.js';

export const chatController = {
  // Send message and get AI response
  async sendMessage(request, reply) {
    try {
      const { message, conversationId } = request.body;
      const options = {
        apiKey: request.headers['x-openai-key'],
        model: request.headers['x-openai-model'],
      };

      // Get or create conversation
      let convId = conversationId;
      if (!convId) {
        convId = `conv_${uuidv4()}`;
      }

      // Ensure conversation exists
      await pool.query(
        `INSERT INTO conversations (external_id, title)
         VALUES ($1, $2)
         ON CONFLICT (external_id) DO NOTHING`,
        [convId, message.substring(0, 100)]
      );

      // Get conversation from DB
      const convResult = await pool.query(
        'SELECT id FROM conversations WHERE external_id = $1',
        [convId]
      );
      const conversationDbId = convResult.rows[0]?.id;

      // Save user message
      await pool.query(
        `INSERT INTO messages (conversation_id, role, content)
         VALUES ($1, $2, $3)`,
        [conversationDbId, 'user', message]
      );

      // Search for relevant context using RAG
      const relevantChunks = await ragService.searchSimilar(message, undefined, options);

      // Get conversation history (last 10 messages)
      const historyResult = await pool.query(
        `SELECT role, content FROM messages
         WHERE conversation_id = $1
         ORDER BY created_at DESC LIMIT 10`,
        [conversationDbId]
      );
      const history = historyResult.rows.reverse();

      // Generate AI response
      const aiResponse = await llmService.generateResponse(
        message,
        relevantChunks,
        history,
        options
      );

      // Save AI response
      const sources = relevantChunks.map((chunk) => ({
        filename: chunk.filename,
        score: chunk.score,
      }));

      await pool.query(
        `INSERT INTO messages (conversation_id, role, content, sources)
         VALUES ($1, $2, $3, $4)`,
        [conversationDbId, 'assistant', aiResponse, JSON.stringify(sources)]
      );

      // Update conversation timestamp
      await pool.query(
        'UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = $1',
        [conversationDbId]
      );

      return reply.send({
        message: aiResponse,
        conversationId: convId,
        sources: sources,
      });
    } catch (error) {
      console.error('Chat error:', error);
      return reply.status(500).send({
        error: 'Failed to process message',
        details: error.message,
      });
    }
  },

  // Get conversation history
  async getHistory(request, reply) {
    try {
      const { conversationId } = request.params;

      const result = await pool.query(
        `SELECT m.role, m.content, m.sources, m.created_at
         FROM messages m
         JOIN conversations c ON m.conversation_id = c.id
         WHERE c.external_id = $1
         ORDER BY m.created_at ASC`,
        [conversationId]
      );

      return reply.send({
        conversationId,
        messages: result.rows,
      });
    } catch (error) {
      console.error('Get history error:', error);
      return reply.status(500).send({ error: 'Failed to get history' });
    }
  },

  // Delete conversation
  async deleteConversation(request, reply) {
    try {
      const { conversationId } = request.params;

      await pool.query(
        'DELETE FROM conversations WHERE external_id = $1',
        [conversationId]
      );

      return reply.send({
        success: true,
        message: 'Conversation deleted',
      });
    } catch (error) {
      console.error('Delete error:', error);
      return reply.status(500).send({ error: 'Failed to delete conversation' });
    }
  },
};
