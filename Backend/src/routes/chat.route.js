import { chatController } from '../controllers/chat.controller.js';

async function chatRoutes(fastify, options) {
  // Send message and get AI response
  fastify.post('/chat', {
    schema: {
      description: 'Send a message and get AI response with RAG',
      tags: ['Chat'],
      body: {
        type: 'object',
        required: ['message'],
        properties: {
          message: { type: 'string', minLength: 1 },
          conversationId: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            conversationId: { type: 'string' },
            sources: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  filename: { type: 'string' },
                  chunk: { type: 'string' },
                  score: { type: 'number' },
                },
              },
            },
          },
        },
      },
    },
    handler: chatController.sendMessage,
  });

  // Get conversation history
  fastify.get('/chat/history/:conversationId', {
    schema: {
      description: 'Get conversation history',
      tags: ['Chat'],
      params: {
        type: 'object',
        properties: {
          conversationId: { type: 'string' },
        },
      },
    },
    handler: chatController.getHistory,
  });

  // Delete conversation
  fastify.delete('/chat/history/:conversationId', {
    schema: {
      description: 'Delete conversation history',
      tags: ['Chat'],
    },
    handler: chatController.deleteConversation,
  });
}

export default chatRoutes;