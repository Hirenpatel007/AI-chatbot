import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config();

const { Pool } = pg;

// Create connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10, // Reduced from 20 to prevent ENOBUFS
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000, // Increased timeout
});

// Handle pool errors
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

// Initialize database with extensions and tables
export async function initDatabase() {
  let retries = 5;
  while (retries > 0) {
    try {
      const client = await pool.connect();
      try {
        // Enable vector extension
        await client.query('CREATE EXTENSION IF NOT EXISTS vector');

        // Create tables if not exist
        await client.query(`
          -- Documents table
          CREATE TABLE IF NOT EXISTS documents (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            filename VARCHAR(500) NOT NULL,
            original_name VARCHAR(500) NOT NULL,
            size INTEGER NOT NULL,
            mime_type VARCHAR(100),
            chunks INTEGER DEFAULT 0,
            status VARCHAR(50) DEFAULT 'processing',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          );

          -- Document chunks with embeddings
          CREATE TABLE IF NOT EXISTS document_chunks (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
            content TEXT NOT NULL,
            chunk_index INTEGER NOT NULL,
            embedding vector(1536),
            metadata JSONB DEFAULT '{}',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          );

          -- Conversations
          CREATE TABLE IF NOT EXISTS conversations (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            external_id VARCHAR(100) UNIQUE,
            title VARCHAR(500),
            metadata JSONB DEFAULT '{}',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          );

          -- Messages
          CREATE TABLE IF NOT EXISTS messages (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
            role VARCHAR(50) NOT NULL,
            content TEXT NOT NULL,
            sources JSONB DEFAULT '[]',
            metadata JSONB DEFAULT '{}',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          );
        `);

        console.log('✅ Database initialized successfully');
        client.release();
        return; // Success, exit function
      } catch (err) {
        client.release();
        throw err;
      }
    } catch (error) {
      retries--;
      console.log(`⚠️ Database connection failed. Retrying... (${retries} attempts left)`);
      if (retries === 0) {
        console.error('❌ Could not connect to database after multiple attempts.');
        throw error;
      }
      // Wait 5 seconds before retrying
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

// Export pool for queries
export default pool;

// Helper functions
export async function query(text, params) {
  const start = Date.now();
  const result = await pool.query(text, params);
  const duration = Date.now() - start;

  if (process.env.NODE_ENV === 'development') {
    console.log('Query executed:', { text: text.substring(0, 50), duration, rows: result.rowCount });
  }

  return result;
}

export async function getClient() {
  return await pool.connect();
}
