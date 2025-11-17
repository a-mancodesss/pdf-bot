# PDF Bot Server

Backend API server for the PDF RAG chat application, handling document processing, vector storage, and AI-powered question-answering.

## Overview

The server consists of two main components:
- **API Server**: Express.js REST API for file uploads and chat queries
- **Worker Process**: Background job processor for PDF parsing and vectorization

## Features

### API Endpoints
- **POST `/upload`**: Upload PDF files for processing
- **POST `/chat`**: Query documents using natural language
- **GET `/`**: Health check endpoint

### Document Processing
- **PDF Parsing**: Extract text content from PDF documents
- **Text Chunking**: Intelligent text splitting (1000 chars, 200 overlap) for optimal retrieval
- **Vector Embeddings**: Generate embeddings using Google Gemini
- **Vector Storage**: Store and index documents in Qdrant vector database

### Architecture
- **Asynchronous Processing**: BullMQ job queue for non-blocking PDF processing
- **RAG Pipeline**: Retrieval-Augmented Generation for context-aware responses
- **Semantic Search**: Vector similarity search with top-k retrieval (k=2)

## Tech Stack

- **Runtime**: Node.js, TypeScript
- **Framework**: Express.js
- **AI/ML**: Google Gemini (embeddings & chat), LangChain
- **Vector DB**: Qdrant
- **Job Queue**: BullMQ with Valkey/Redis
- **File Upload**: Multer

## Setup

### Prerequisites
- Node.js & npm (or pnpm)
- Docker & Docker Compose
- Google Gemini API key

### Installation

```sh
# Install dependencies
npm install

# Build TypeScript
npm run build
```

### Environment Variables

Create a `.env` file with:

```env
GOOGLE_API_KEY=your_google_api_key
VALKEY_HOST=localhost
QDRANT_HOST=localhost
FRONTEND_URL=http://localhost:3000
PORT=8080
```

### Running

```sh
# Start infrastructure (Valkey, Qdrant)
docker-compose up -d

# Start API server and worker together
npm run start:all

# Or run separately:
npm run dev        # API server only
npm run dev:worker # Worker only
```

## API Usage

### Upload PDF
```bash
curl -X POST http://localhost:8080/upload \
  -F "pdf=@document.pdf"
```

### Query Documents
```bash
curl -X POST http://localhost:8080/chat \
  -H "Content-Type: application/json" \
  -d '{"query": "What is the main topic?"}'
```

## Project Structure

```
pdf-bot-server/
├── src/
│   ├── index.ts    # Express API server
│   └── worker.ts   # BullMQ worker for PDF processing
├── uploads/        # Temporary PDF storage
└── dist/           # Compiled JavaScript
```

## Dependencies

- **LangChain**: Document processing and vector store integration
- **BullMQ**: Job queue management
- **Qdrant**: Vector database client
- **Google Gemini**: Embeddings and chat completions

