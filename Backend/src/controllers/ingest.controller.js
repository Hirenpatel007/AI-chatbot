import { mkdir, unlink, writeFile } from 'fs/promises';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import pool from '../config/db.js';
import { ingestService } from '../services/ingest.service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const UPLOAD_DIR = join(__dirname, '../../uploads');

export const ingestController = {
  // Upload and process document
  async uploadDocument(request, reply) {
    try {
      const data = await request.file();

      if (!data) {
        return reply.status(400).send({ error: 'No file uploaded' });
      }

      const { filename, mimetype } = data;
      const buffer = await data.toBuffer();

      // Generate unique filename
      const uniqueFilename = `${uuidv4()}_${filename}`;
      const filePath = join(UPLOAD_DIR, uniqueFilename);

      // Ensure upload directory exists
      await mkdir(UPLOAD_DIR, { recursive: true });

      // Save file
      await writeFile(filePath, buffer);

      // Create document record
      const docResult = await pool.query(
        `INSERT INTO documents (filename, original_name, size, mime_type, status)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        [uniqueFilename, filename, buffer.length, mimetype, 'processing']
      );
      const documentId = docResult.rows[0].id;

      const options = {
        apiKey: request.headers['x-openai-key'],
        model: request.headers['x-openai-model'],
      };

      // Process document asynchronously
      ingestService.processDocument(documentId, filePath, mimetype, options)
        .then(async (chunks) => {
          await pool.query(
            `UPDATE documents SET status = 'processed', chunks = $1, updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
            [chunks, documentId]
          );
        })
        .catch(async (error) => {
          console.error('Processing error:', error);
          await pool.query(
            `UPDATE documents SET status = 'error', updated_at = CURRENT_TIMESTAMP
             WHERE id = $1`,
            [documentId]
          );
        });

      return reply.send({
        success: true,
        documentId,
        filename,
        message: 'Document uploaded and processing started',
      });
    } catch (error) {
      console.error('Upload error:', error);
      return reply.status(500).send({
        error: 'Failed to upload document',
        details: error.message,
      });
    }
  },

  // Get all documents
  async getDocuments(request, reply) {
    try {
      const result = await pool.query(
        `SELECT id, original_name as filename, size, chunks, status, created_at as "createdAt"
         FROM documents
         ORDER BY created_at DESC`
      );

      return reply.send({
        documents: result.rows,
      });
    } catch (error) {
      console.error('Get documents error:', error);
      return reply.status(500).send({ error: 'Failed to get documents' });
    }
  },

  // Get single document
  async getDocument(request, reply) {
    try {
      const { id } = request.params;

      const result = await pool.query(
        `SELECT id, original_name as filename, size, chunks, status, created_at, updated_at
         FROM documents WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return reply.status(404).send({ error: 'Document not found' });
      }

      return reply.send(result.rows[0]);
    } catch (error) {
      console.error('Get document error:', error);
      return reply.status(500).send({ error: 'Failed to get document' });
    }
  },

  // Delete document
  async deleteDocument(request, reply) {
    try {
      const { id } = request.params;

      // Get filename first
      const docResult = await pool.query(
        'SELECT filename FROM documents WHERE id = $1',
        [id]
      );

      if (docResult.rows.length === 0) {
        return reply.status(404).send({ error: 'Document not found' });
      }

      // Delete file
      const filePath = join(UPLOAD_DIR, docResult.rows[0].filename);
      try {
        await unlink(filePath);
      } catch (e) {
        console.warn('File already deleted:', e.message);
      }

      // Delete from database (cascades to chunks)
      await pool.query('DELETE FROM documents WHERE id = $1', [id]);

      return reply.send({
        success: true,
        message: 'Document deleted',
      });
    } catch (error) {
      console.error('Delete document error:', error);
      return reply.status(500).send({ error: 'Failed to delete document' });
    }
  },
};
