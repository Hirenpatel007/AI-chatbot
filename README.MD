# 🤖 Hari AI Chatbot

> A powerful RAG (Retrieval-Augmented Generation) powered AI chatbot built with React, Node.js, and OpenAI.
> Upload documents, ask questions, and get intelligent responses grounded in your own data.

**Created by:** [Hiren Patel](https://github.com/hirenpatel007)

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Usage Guide](#usage-guide)
- [API Documentation](#api-documentation)
- [Troubleshooting](#troubleshooting)
- [Project Structure](#project-structure)
- [Credits](#credits)

---

## ✨ Features

### Core Functionality
- 🧠 **AI-Powered Chat** — Intelligent responses using GPT-4o, GPT-4o Mini, or GPT-3.5 Turbo
- 📄 **Document Ingestion** — Upload and process PDF, TXT, and DOCX files
- 🔍 **Semantic Search** — RAG-powered retrieval with PGVector embeddings
- 💾 **Conversation History** — Persistent chat history with PostgreSQL
- ⚙️ **Settings Management** — Configure API keys and models via the UI

### Frontend (React + Vite)
- Modern, responsive UI with TailwindCSS
- Real-time message streaming
- Document management dashboard
- Settings/Configuration page with LocalStorage persistence
- Mobile-friendly design

### Backend (Node.js + Fastify)
- RESTful API with OpenAPI/Swagger documentation
- Database migrations and schema management
- Connection pooling with optimized resource usage
- Graceful error handling and logging

### Database (PostgreSQL + PGVector)
- Vector embeddings for semantic search
- Document and chunk storage
- Conversation management
- Efficient similarity queries

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, TailwindCSS, Axios, Lucide Icons |
| **Backend** | Node.js, Fastify, OpenAI SDK |
| **Database** | PostgreSQL 16, PGVector |
| **DevOps** | Docker, Docker Compose |
| **LLM** | OpenAI (GPT-4o, GPT-4o Mini, GPT-3.5 Turbo) |

---

## 📦 Prerequisites

Before you start, ensure you have:

- **Node.js** v18+ (LTS recommended)
- **Docker & Docker Compose** (for database)
- **OpenAI API Key** with available quota
- **PostgreSQL** 16 (via Docker)

### Optional
- VS Code with REST Client extension
- Postman or Insomnia (for API testing)

---

## 🚀 Installation

### 1. Clone the Repository
\`\`\`bash
git clone <repository-url>
cd AI-CHATBOT
\`\`\`

### 2. Set Up Environment Variables

**Backend** — Create `Backend/.env`:
\`\`\`env
PORT=3001
HOST=127.0.0.1
NODE_ENV=development

DATABASE_URL=postgresql://Hariadmin:secure123@127.0.0.1:5432/AI_chatbot

OPENAI_API_KEY=sk-proj-YOUR_API_KEY_HERE

TOP_K_RESULTS=5
MAX_FILE_SIZE=10485760
\`\`\`

**Frontend** — Create `Frontend/.env.local`:
\`\`\`env
VITE_API_URL=http://localhost:3001
\`\`\`

### 3. Start PostgreSQL with Docker
\`\`\`bash
docker-compose up -d
\`\`\`

### 4. Install Dependencies

**Backend:**
\`\`\`bash
cd Backend
npm install
\`\`\`

**Frontend:**
\`\`\`bash
cd Frontend
npm install
\`\`\`

---

## ⚙️ Configuration

### API Key Configuration

#### Method 1: Server-Side (Backend `.env`)
Set `OPENAI_API_KEY` in `Backend/.env` — used as fallback for all requests.

#### Method 2: Client-Side (Settings UI) ✅ **Recommended**
1. Open app → **Settings** tab
2. Enter your OpenAI API key
3. Select preferred model (GPT-4o, GPT-4o Mini, or GPT-3.5 Turbo)
4. Click **Save**

**Priority:** Client-side key > Server-side key

---

## 🏃 Running the Application

### Development Mode

**Terminal 1 — Backend:**
\`\`\`bash
cd Backend
npm run dev
\`\`\`
Backend: `http://127.0.0.1:3001`

**Terminal 2 — Frontend:**
\`\`\`bash
cd Frontend
npm run dev
\`\`\`
Frontend: `http://localhost:3000`

**Terminal 3 — Database:**
\`\`\`bash
docker-compose up
\`\`\`
PostgreSQL: `localhost:5432`

---

## 📖 Usage Guide

### 1. Chat with AI
- Open **Chat** tab
- Type your question and press **Send**
- AI responds with relevant information from uploaded documents

### 2. Upload Documents
- Go to **Documents** tab
- Click **Upload Document** or drag & drop a file
- Supported: PDF, TXT, DOCX (Max 10MB)

### 3. Configure Settings
- Click **Settings** in sidebar
- Enter OpenAI API key (optional)
- Select model and preferences
- Click **Save**

---

## 🔌 API Documentation

### Base URL
\`http://localhost:3001\`

### Key Endpoints

**Chat:**
\`\`\`http
POST /api/chat
Content-Type: application/json
x-openai-key: sk-... (optional)

{
  "message": "What is RAG?",
  "conversationId": "conv_..."
}
\`\`\`

**Upload Document:**
\`\`\`http
POST /api/ingest
Content-Type: multipart/form-data
\`\`\`

**Get Documents:**
\`\`\`http
GET /api/documents
\`\`\`

**Delete Document:**
\`\`\`http
DELETE /api/documents/{documentId}
\`\`\`

### Swagger Documentation
Visit: `http://localhost:3001/docs`

---

## 🐛 Troubleshooting

### 429 You exceeded your current quota
- ❌ API key has no available credits
- ✅ **Solution:** Add payment at https://platform.openai.com/account/billing

### 401 Incorrect API key provided
- ❌ API key is invalid or revoked
- ✅ **Solution:** Generate new key at https://platform.openai.com/account/api-keys

### EADDRINUSE: Port 3001 already in use
\`\`\`bash
# Windows
netstat -ano | findstr "3001"
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :3001
kill -9 <PID>
\`\`\`

### Database connection failed
\`\`\`bash
docker-compose up -d
npm run dev
\`\`\`

---

## 📁 Project Structure

\`\`\`
AI-CHATBOT/
├── Backend/
│   ├── src/
│   │   ├── index.js
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── routes/
│   │   └── utils/
│   ├── .env
│   └── package.json
├── Frontend/
│   ├── src/
│   │   ├── index.jsx
│   │   ├── App.jsx
│   │   ├── pages/
│   │   ├── components/
│   │   ├── api/
│   │   └── styles.css
│   └── package.json
├── docker-compose.yml
└── README.md
\`\`\`

---

## 📝 License

MIT License

---

## 👨‍💻 Created By

**Hiren Patel**

### Key Contributions
- Full-stack architecture design
- RAG implementation with vector embeddings
- UI/UX with React and TailwindCSS
- Backend API with Fastify
- Database schema design
- Docker containerization

### Special Thanks
- OpenAI for GPT-4o and embedding models
- Fastify community for web framework
- PGVector team for vector database
- React and Vite communities

---

**Last Updated:** December 4, 2025
**Version:** 1.0.0

*Built with ❤️ by Hiren Patel*
