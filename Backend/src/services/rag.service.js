import pool from '../config/db.js';
import { llmService } from './llm.service.js';

const TOP_K = parseInt(process.env.TOP_K_RESULTS) || 5;

export const ragService = {
  // Search for similar chunks
  async searchSimilar(query, topK = TOP_K, options = {}) {
    try {
      // Generate embedding for query
      const queryEmbedding = await llmService.generateEmbedding(query, options);

      // Search using cosine similarity
      const result = await pool.query(
        `SELECT
          dc.content,
          dc.chunk_index,
          d.original_name as filename,
          1 - (dc.embedding <=> $1::vector) as score
         FROM document_chunks dc
         JOIN documents d ON dc.document_id = d.id
         WHERE d.status = 'processed'
         ORDER BY dc.embedding <=> $1::vector
         LIMIT $2`,
        [`[${queryEmbedding.join(',')}]`, topK]
      );

      return result.rows.map((row) => ({
        content: row.content,
        filename: row.filename,
        chunkIndex: row.chunk_index,
        score: parseFloat(row.score).toFixed(4),
      }));
    } catch (error) {
      console.error('RAG Search Error:', error);
      // Return empty array if search fails (allows fallback to general response)
      return [];
    }
  },

  // Store chunk with embedding
  async storeChunk(documentId, content, chunkIndex, embedding) {
    try {
      await pool.query(
        `INSERT INTO document_chunks (document_id, content, chunk_index, embedding)
         VALUES ($1, $2, $3, $4::vector)`,
        [documentId, content, chunkIndex, `[${embedding.join(',')}]`]
      );
    } catch (error) {
      console.error('Store chunk error:', error);
      throw error;
    }
  },
};
