# PDF RAG Chat Application

A Retrieval-Augmented Generation (RAG) application that enables intelligent question-answering over PDF documents using AI-powered semantic search and natural language processing.

## Features

### Document Processing
- **PDF Upload & Processing**: Upload PDF documents through an intuitive chat interface
- **Asynchronous Processing**: Background job queue (BullMQ) for efficient document processing
- **Intelligent Chunking**: Automatic text splitting with configurable chunk size and overlap for optimal retrieval

### RAG Capabilities
- **Semantic Search**: Vector-based document retrieval using Qdrant vector database
- **Context-Aware Responses**: AI-powered answers based on document content using Google Gemini
- **Structured Extraction**: Extract and format information (questions, answers, key points) from documents
- **Multi-document Support**: Process and query multiple PDF documents

### User Interface
- **Modern Chat Interface**: Clean, responsive chat UI with real-time messaging
- **File Attachment**: Click to upload PDF files

### Technical Stack
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, shadcn-ui
- **Backend**: Express.js, Node.js, TypeScript
- **AI/ML**: Google Gemini (embeddings & chat), LangChain
- **Infrastructure**: Qdrant (vector store), Valkey/Redis (job queue), Docker

## Quick Start

### Prerequisites
- Node.js & npm (or pnpm)
- Docker & Docker Compose (for services)

### Installation

```sh
# Clone the repository
git clone <YOUR_GIT_URL>
cd pdf-bott

# Install frontend dependencies
cd pdf-bot
npm install

# Install backend dependencies
cd ../pdf-bot-server
npm install
```

### Environment Setup

Create `.env` files with required configuration:
- `GOOGLE_API_KEY`: Google Gemini API key
- `VALKEY_HOST`: Redis/Valkey host (default: localhost)
- `QDRANT_HOST`: Qdrant host (default: localhost)
- `FRONTEND_URL`: Frontend URL for CORS
- `PORT`: Server port (default: 8080)

### Running the Application

```sh
# Start infrastructure services (Redis, Qdrant)
docker-compose up -d

# Build backend
cd pdf-bot-server
npm run build

# Start backend server and worker
npm run start:all

# Start frontend (in another terminal)
cd pdf-bot
npm run dev
```

## Usage

1. **Upload a PDF**: Click the attachment icon and select a PDF file
2. **Wait for Processing**: The document is processed in the background and indexed
3. **Ask Questions**: Type questions about the document content
4. **Get Answers**: Receive AI-generated responses based on the document context
