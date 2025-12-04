import { ingestController } from '../controllers/ingest.controller.js';

async function ingestRoutes(fastify, options) {
  // Upload and ingest document
  fastify.post('/ingest', {
    schema: {
      description: 'Upload and process document for RAG',
      tags: ['Ingest'],
      consumes: ['multipart/form-data'],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            documentId: { type: 'string' },
            filename: { type: 'string' },
            chunks: { type: 'number' },
          },
        },
      },
    },
    handler: ingestController.uploadDocument,
  });

  // Get all documents
  fastify.get('/documents', {
    schema: {
      description: 'Get all ingested documents',
      tags: ['Documents'],
    },
    handler: ingestController.getDocuments,
  });

  // Get single document
  fastify.get('/documents/:id', {
    schema: {
      description: 'Get document details',
      tags: ['Documents'],
    },
    handler: ingestController.getDocument,
  });

  // Delete document
  fastify.delete('/documents/:id', {
    schema: {
      description: 'Delete document and its chunks',
      tags: ['Documents'],
    },
    handler: ingestController.deleteDocument,
  });
}

export default ingestRoutes;