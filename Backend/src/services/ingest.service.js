import { readFile } from 'fs/promises';
import mammoth from 'mammoth';
import pdf from 'pdf-parse';
import { chunkText } from '../utils/chunkText.js';
import { llmService } from './llm.service.js';
import { ragService } from './rag.service.js';

export const ingestService = {
  // Process uploaded document
  async processDocument(documentId, filePath, mimeType, options = {}) {
    try {
      // Extract text based on file type
      const text = await this.extractText(filePath, mimeType);

      if (!text || text.trim().length === 0) {
        throw new Error('No text content extracted from document');
      }

      // Chunk the text
      const chunks = chunkText(text);

      // Process each chunk
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];

        // Generate embedding
        const embedding = await llmService.generateEmbedding(chunk, options);

        // Store chunk with embedding
        await ragService.storeChunk(documentId, chunk, i, embedding);

        // Rate limiting (avoid API throttling)
        if (i < chunks.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      }

      console.log(`✅ Processed ${chunks.length} chunks for document ${documentId}`);
      return chunks.length;
    } catch (error) {
      console.error('Ingest error:', error);
      throw error;
    }
  },

  // Extract text from different file formats
  async extractText(filePath, mimeType) {
    const buffer = await readFile(filePath);

    switch (mimeType) {
      case 'application/pdf':
        return this.extractFromPDF(buffer);

      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        return this.extractFromDocx(buffer);

      case 'text/plain':
      case 'text/markdown':
        return buffer.toString('utf-8');

      default:
        throw new Error(`Unsupported file type: ${mimeType}`);
    }
  },

  // Extract text from PDF
  async extractFromPDF(buffer) {
    try {
      const data = await pdf(buffer);
      return data.text;
    } catch (error) {
      console.error('PDF extraction error:', error);
      throw new Error('Failed to extract text from PDF');
    }
  },

  // Extract text from DOCX
  async extractFromDocx(buffer) {
    try {
      const result = await mammoth.extractRawText({ buffer });
      return result.value;
    } catch (error) {
      console.error('DOCX extraction error:', error);
      throw new Error('Failed to extract text from DOCX');
    }
  },
};
