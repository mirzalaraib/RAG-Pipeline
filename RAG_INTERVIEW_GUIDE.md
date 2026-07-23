# RAG Pipeline - Interview Guide

## Overview
This is a **Retrieval-Augmented Generation (RAG)** system built with Node.js, LanceDB, and Google Gemini. It answers questions based on uploaded documents (PDFs, text files, etc.) by retrieving relevant chunks and generating contextual answers.

---

## High-Level Architecture

```
User Question
     │
     ▼
┌─────────────────┐
│  Embedding      │  Convert question → vector (Gemini)
│  Service        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Vector DB      │  LanceDB similarity search
│  (LanceDB)      │  Find top-k relevant chunks
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Prompt Builder │  Combine question + chunks
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  LLM            │  Generate answer (Gemini)
│  (Gemini)       │
└────────┬────────┘
         │
         ▼
   Answer + Sources
```

---

## 1. Document Ingestion Pipeline

When a user uploads a document:

```
Upload → Parse → Chunk → Embed → Store in Vector DB
```

### Step 1: Upload (`document.Controller.js`)
- Accepts PDF/text files via Multer
- Stores file temporarily in `src/uploads/`
- Calls `processingService.ingestDocument(file)`

### Step 2: Parse (`parsers/parser.Factory.js`)
- Detects file MIME type
- Selects appropriate parser:
  - PDF → `pdf.parser.js` (uses pdf-parse or similar)
  - Text → `text.parser.js`
- Extracts raw text from document

### Step 3: Chunk (`chunkers/text.Chunker.js`)
- Splits text into manageable chunks
- Each chunk contains:
  - `text`: the chunk content
  - `chunkNumber`: sequential index
  - `startIndex`, `endIndex`: character positions
- Prevents context window overflow and improves retrieval precision

### Step 4: Embed (`embedding.Service.js`)
- Uses **Gemini Embedding Model** (`gemini-embedding-2`)
- Converts each chunk text → 3072-dimensional vector
- Batches requests with concurrency control (configurable)
- Returns chunks with `.embedding` field populated

### Step 5: Enrich & Store (`vector.Service.js`)
- Adds metadata to each chunk:
  - `documentId`: unique ID for the uploaded document
  - `fileName`, `mimeType`, `fileSize`, `uploadDate`
- Bulk inserts into LanceDB table `document_chunks`

---

## 2. Data Model

### LanceDB Table: `document_chunks`

| Field | Type | Description |
|-------|------|-------------|
| `documentId` | String | Unique ID of uploaded document |
| `chunkId` | String | Unique ID for this chunk |
| `fileName` | String | Original file name |
| `mimeType` | String | File type (application/pdf, text/plain) |
| `fileSize` | BigInt | File size in bytes |
| `uploadDate` | Number | Timestamp of upload |
| `chunkNumber` | Number | Order within document |
| `startIndex` | Number | Start char position |
| `endIndex` | Number | End char position |
| `text` | String | Actual chunk content |
| `embedding` | Float32Array (3072 dims) | Vector representation |
| `createdAt` | Number | Record creation timestamp |

---

## 3. Query / Retrieval Flow

### User asks: *"Who has .NET experience?"*

```
Question → Embed → Vector Search → Top Chunks → Build Prompt → Generate Answer
```

### Step 1: Generate Query Embedding
```javascript
// retrieval.Service.js
const queryEmbedding = await embeddingService.generateEmbedding(question);
```

### Step 2: Vector Similarity Search
```javascript
// vector.Service.js
const chunks = await vectorService.searchChunks(queryEmbedding, { limit: 5 });
```

- Searches ALL chunks across ALL documents
- Returns top-5 most similar chunks by cosine distance
- Results include source metadata (`fileName`, `documentId`)

### Step 3: Build Prompt
```javascript
// prompt.Service.js
const prompt = promptService.buildPrompt(question, chunks);
```

- Injects retrieved chunks as context
- Instructs LLM to answer based only on provided context
- Includes source citations if needed

### Step 4: Generate Answer
```javascript
// chat.Service.js
const answer = await geminiChat.generateAnswer(prompt);
```

- Sends prompt to Gemini
- Returns synthesized answer
- Returns original chunks as `sources`

### Final Response:
```json
{
  "answer": "Based on the resumes, Alice and Bob have .NET experience...",
  "sources": [
    { "fileName": "alice_resume.pdf", "text": "...", "_distance": 0.12 },
    { "fileName": "bob_resume.pdf", "text": "...", "_distance": 0.18 }
  ]
}
```

---

## 4. Key Features

### Multi-Document Search
- All documents indexed in a **single shared table**
- No manual document selection needed
- Vector search automatically finds relevant chunks across all docs
- Example: upload 100 resumes → ask "who knows Python?" → finds candidates from multiple resumes

### Source Attribution
- Every chunk carries `fileName` and `documentId`
- Response includes `sources` array showing which files contributed to the answer

### Graceful Fallback
- If LanceDB isn't available, falls back to localStorage mock data
- If Gemini API fails, can integrate alternative LLMs (OpenAI, Claude, etc.)

### Modular Design
- Swap embeddings, LLM, or vector DB without changing business logic
- Each concern is isolated: parsing, chunking, embedding, retrieval, generation

---

## 5. Technology Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Runtime | Node.js | Server execution |
| Embeddings | Google Gemini `gemini-embedding-2` | Text → vector |
| Vector DB | LanceDB | Similarity search |
| LLM | Google Gemini `gemini-3.5-flash` | Answer generation |
| Parser | pdf-parse / raw text | Extract text from files |
| Framework | Express.js | REST API |

---

## 6. Configuration (`.env`)

```env
PORT=3000
NODE_ENV=development
UPLOAD_DIR=src/uploads
GEMINI_API_KEY=your_key
LANCEDB_PATH=./database/rag-db
EMBEDDING_DIMENSIONS=3072
EMBEDDING_CONCURRENCY=5
EMBEDDING_MODEL="gemini-embedding-2"
GEMINI_CHAT_MODEL=gemini-3.5-flash
```

---

## 7. API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/documents/upload` | Upload and index a document |
| POST | `/api/chat/ask` | Ask a question against indexed documents |
| DELETE | `/api/documents/:id` | Delete a document and its chunks |
| GET | `/api/documents` | List all indexed documents |
| GET | `/api/db/view` | Debug: inspect vector DB contents |

---

## 8. Common Interview Questions & Answers

### Q: How does RAG differ from a plain LLM call?
**A:** Plain LLM relies only on training data (knowledge cutoff, hallucinations). RAG retrieves fresh, relevant context from a custom document store and grounds the answer in real data.

### Q: Why chunk documents?
**A:** Chunking:
- Respects LLM context window limits
- Enables granular retrieval (smaller, more precise matches)
- Reduces noise in search results

### Q: Why use vector embeddings instead of keyword search?
**A:** Embeddings capture **semantic meaning**. "Find .NET developer" matches resumes mentioning "C#", "ASP.NET", or "dot net experience" even without exact keyword overlap.

### Q: Is multi-document search supported?
**A:** Yes. All chunks from all documents are stored in one LanceDB table. Querying without a `documentId` filter searches across all indexed files automatically.

### Q: How do you ensure answers are grounded?
**A:** The prompt explicitly instructs the LLM: *"Answer based ONLY on the following context..."* If the context doesn't contain the answer, the model says so.

### Q: What happens if the vector DB is empty?
**A:** The retrieval step returns an empty array; the prompt builder handles this and returns a "No relevant context found" response.

### Q: Why LanceDB?
**A:** LanceDB is:
- Embedded/local-first (no server needed)
- Fast approximate nearest neighbor search
- Supports metadata filtering alongside vector search
- Simple columnar format ideal for RAG

### Q: How is concurrency handled during embedding?
**A:** `EMBEDDING_CONCURRENCY=5` controls parallel requests to Gemini, preventing rate limits while maintaining throughput.

---

## 9. File Map

```
src/
├── parsers/
│   ├── parser.Factory.js      # Selects parser by MIME type
│   ├── pdf.parser.js          # Extracts text from PDFs
│   └── text.parser.js         # Reads plain text files
├── chunkers/
│   └── text.Chunker.js        # Splits text into chunks
├── embeddings/
│   └── gemini.Embedding.js    # Gemini embedding client
├── vector-db/
│   └── lancedb.Client.js      # LanceDB connection manager
├── services/
│   ├── processing.Service.js  # Orchestrates ingestion pipeline
│   ├── embedding.Service.js   # Batches embedding generation
│   ├── vector.Service.js      # LanceDB CRUD + search
│   ├── retrieval.Service.js   # Query embedding + search
│   ├── prompt.Service.js      # Builds LLM prompt with context
│   └── chat.Service.js        # LLM call + response formatting
└── tests/                     # Unit tests per module
```

---

## 10. Quick Flow Diagram

```
┌─────────────────┐     ┌──────────────┐     ┌─────────────────┐
│  Upload File    │────▶│   Parser     │────▶│   Chunker       │
└─────────────────┘     └──────────────┘     └────────┬────────┘
                                                        │
                                                       ┌▼────────┐
                                                       │ Chunks  │
                                                       └───┬────┘
                                                           │
                                                    ┌──────▼──────┐
                                                    │ Embedder    │
                                                    │ (Gemini)    │
                                                    └──────┬──────┘
                                                           │
                                                    ┌──────▼─────────┐
                                                    │ Vector DB      │
                                                    │ (LanceDB)      │
                                                    └────────────────┘

Query Flow:
┌──────────────┐     ┌──────────────────┐     ┌─────────────────┐
│ User Question│────▶│  Vector Search   │────▶│  Prompt Builder │
└──────────────┘     │ (Top-K chunks)    │     └────────┬────────┘
                     └──────────────────┘               │
                                                         ▼
                                                  ┌──────────────┐
                                                  │ Gemini LLM   │
                                                  └──────────────┘
```

---

## 11. Performance Notes

- **Embedding**: Batch processing with configurable concurrency (default 5)
- **Search**: LanceDB approximate nearest neighbor - sub-second even with millions of chunks
- **Storage**: Local disk (`./database/rag-db`) - zero infrastructure overhead
- **Latency**: Dominated by Gemini API round-trip for both embedding and generation

---

## 12. Limitations & Improvements

| Current Limitation | Improvement |
|--------------------|-------------|
| No incremental updates; replaces chunks per doc | Implement UPSERT instead of append |
| Fixed chunk size strategy | Add recursive character splitter, semantic chunking |
| No hybrid search (keyword + vector) | Add BM25 + vector fusion |
| Single-user local DB | Add multi-user isolation via user-scoped tables |
| No re-ranking | Add cross-encoder reranking after initial retrieval |
| No caching | Cache frequent query embeddings + answers |