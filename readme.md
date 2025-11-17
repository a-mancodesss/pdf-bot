## PDF Bot – Fullstack RAG Assistant

Unified documentation for the PDF Bot project, containing both the chat frontend and the document-processing backend. The repo is organized as a monorepo where each component can also live as a Git subtree (e.g., `frontend/` and `server/`).

---

## Repository Layout

```
pdf-bot/
├── frontend/   # React chat UI (can be added as subtree)
├── server/     # Express API + worker (can be added as subtree)
└── docker/     # Optional infra manifests (Qdrant, Valkey)
```

Clone or add subtrees as needed:

```sh
# example: add backend as subtree
git subtree add --prefix server <backend_repo_url> main --squash

# example: add frontend as subtree
git subtree add --prefix frontend <frontend_repo_url> main --squash
```

---

## End-to-End Overview

- **Upload PDFs** through the chat UI.
- **Server queues processing** jobs that parse, chunk, and embed documents with Google Gemini + LangChain.
- **Vectors stored in Qdrant**, with metadata managed via BullMQ/Valkey.
- **Chat requests run Retrieval-Augmented Generation (RAG)** to provide grounded answers from the indexed PDFs.

---

## Feature Highlights

**Frontend**
- Modern React/Vite chat interface with Tailwind + shadcn-ui.
- Drag-and-drop / click-to-upload PDF support.
- Real-time messaging and status indicators.

**Backend**
- Express REST API (`/upload`, `/chat`, `/` health check).
- Worker service that parses PDFs, chunks text (1,000 chars / 200 overlap), embeds via Google Gemini, and stores in Qdrant.
- BullMQ queue ensures asynchronous, non-blocking processing.
- Retrieval pipeline performs semantic search with k=2 matches for context-aware answers.

---

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, shadcn-ui.
- **Backend**: Node.js, Express, TypeScript, Multer file uploads.
- **AI/ML**: Google Gemini (embeddings + chat), LangChain.
- **Infra**: Qdrant vector DB, Valkey/Redis for BullMQ, Docker + Compose for local services.

---

## Prerequisites

- Node.js 18+ with npm or pnpm.
- Docker & Docker Compose (for Qdrant / Valkey).
- Google Gemini API key.

Optional: configure separate `.nvmrc` or package managers inside each subtree.

---

## Installation

```sh
# clone top-level repo
git clone <YOUR_GIT_URL> pdf-bot
cd pdf-bot

# install frontend deps
cd frontend
npm install

# install backend deps
cd ../server
npm install
```

If the frontend/backends are subtrees, run the installs inside the respective directories after adding them.

---

## Environment Configuration

Create `.env` files inside both `frontend/` and `server/` as needed.

**Server `.env`:**

```env
GOOGLE_API_KEY=your_google_api_key
VALKEY_HOST=localhost
QDRANT_HOST=localhost
FRONTEND_URL=http://localhost:3000
PORT=8080
```

Frontend typically needs API base URL and feature flags (e.g., `VITE_API_BASE_URL=http://localhost:8080`).

---

## Running Locally

```sh
# start infrastructure (from repo root)
docker compose up -d

# start backend API + worker
cd server
npm run build
npm run start:all  # or `npm run dev` & `npm run dev:worker` in separate panes

# start frontend (new terminal)
cd frontend
npm run dev
```

The frontend dev server defaults to `http://localhost:3000`, backend to `http://localhost:8080`.

---

## API Reference

```sh
# Upload PDF
curl -X POST http://localhost:8080/upload \
  -F "pdf=@document.pdf"

# Chat over documents
curl -X POST http://localhost:8080/chat \
  -H "Content-Type: application/json" \
  -d '{"query":"What is the main topic?"}'
```

---

## Typical Workflow

1. Add/update the `frontend/` and `server/` subtrees.
2. Install dependencies in both projects.
3. Start infra with Docker Compose (`Qdrant`, `Valkey`).
4. Launch backend API + worker.
5. Run the frontend dev server.
6. Upload PDFs, wait for background processing, then ask questions via the chat UI.

---

## Project Structure (Server)

```
server/
├── src/
│   ├── index.ts    # Express API server
│   └── worker.ts   # BullMQ worker for PDF processing
├── uploads/        # Temporary PDF storage
└── dist/           # Compiled JavaScript
```

---

## Dependencies of Note

- `LangChain` for PDF parsing, chunking, and vector-store orchestration.
- `BullMQ` + `Valkey/Redis` for job queue management.
- `Qdrant` client for vector similarity search.
- `Google Gemini` for embeddings and chat completion.

---

## Contributing / Next Steps

- Keep frontend and backend histories clean by using subtrees (`git subtree pull --prefix ...`).
- Add monitoring/logging hooks as needed for production.
- Extend the RAG pipeline with custom prompts or rerankers for domain-specific use cases.

Happy building!
