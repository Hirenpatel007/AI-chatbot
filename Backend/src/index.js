import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import dotenv from 'dotenv';
import Fastify from 'fastify';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

// Routes
import chatRoutes from './routes/chat.route.js';
import ingestRoutes from './routes/ingest.route.js';

// Database
import pool, { initDatabase } from './config/db.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Create Fastify instance
const fastify = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    transport: {
      target: 'pino-pretty',
      options: {
        translateTime: 'HH:MM:ss Z',
        ignore: 'pid,hostname',
      },
    },
  },
});

// Register plugins
async function registerPlugins() {
  // CORS
  await fastify.register(cors, {
    origin: true,
    credentials: true,
  });

  // Multipart for file uploads
  await fastify.register(multipart, {
    limits: {
      fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024,
    },
  });

  // Static files
  await fastify.register(fastifyStatic, {
    root: join(__dirname, '../uploads'),
    prefix: '/uploads/',
  });

  // Swagger documentation
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'AI Chatbot API',
        description: 'RAG-powered AI Chatbot API',
        version: '1.0.0',
      },
      servers: [
        {
          url: `http://localhost:${process.env.PORT || 3001}`,
          description: 'Development server',
        },
      ],
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
  });
}

// Register routes
async function registerRoutes() {
  // Root route
  fastify.get('/', async () => ({
    message: 'AI Chatbot API is running',
    docs: '/docs',
    health: '/health'
  }));

  // Health check
  fastify.get('/health', async () => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  }));

  // API routes
  await fastify.register(chatRoutes, { prefix: '/api' });
  await fastify.register(ingestRoutes, { prefix: '/api' });
}

// Start server
async function start() {
  try {
    // Initialize database
    await initDatabase();
    console.log('✅ Database connected');

    // Register plugins
    await registerPlugins();
    console.log('✅ Plugins registered');

    // Register routes
    await registerRoutes();
    console.log('✅ Routes registered');

    // Start listening
    const port = parseInt(process.env.PORT) || 3001;
    // Use 127.0.0.1 on Windows to avoid IPv6 TIME_WAIT backlog
    const host = process.env.HOST || '127.0.0.1';

    await fastify.listen({ port, host });
    console.log(`🚀 Server running at http://${host}:${port}`);
    console.log(`📚 API Docs at http://${host}:${port}/docs`);
  } catch (error) {
    console.error('❌ Server failed to start:', error);
    process.exit(1);
  }
}

// Handle shutdown
const gracefulShutdown = async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await fastify.close();
  await pool.end();
  process.exit(0);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start the server
start();
