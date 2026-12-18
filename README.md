# DocuMind

Upload PDFs and ask questions about the one you select. Built on your existing RAG code:
PyPDFLoader → RecursiveCharacterTextSplitter (1000 / 200) → `all-MiniLM-L6-v2` → ChromaDB → MMR (k=4, fetch_k=10, lambda_mult=0.5) → Groq `openai/gpt-oss-120b`.

## Run it

**Backend** (Python 3.10+):

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
```

Put your key in `backend/.env`:

```
GROQ_API_KEY=your_real_key
```

```bash
uvicorn main:app --reload
```

The first start downloads the embedding model (~90 MB) once. API docs: http://localhost:8000/docs

**Frontend** (Node 18+), in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. To point at a different backend, copy `.env.example` to `.env` and edit `VITE_API_URL`.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/upload` | Multipart PDF upload → saved to `uploads/`, chunked, embedded, stored in ChromaDB |
| POST | `/chat` | `{"question": "...", "filename": "X.pdf"}` → `{"answer": "...", "sources": [{"filename", "page"}]}` |
| GET | `/documents` | List uploaded PDFs |
| DELETE | `/documents/{filename}` | Delete the PDF and its vectors |

`/chat` takes a `filename` in addition to `question` so retrieval can be limited to the selected PDF.

## How it works

- `store.py` creates the embedding model and ChromaDB once (at startup) and reuses them. The database in `Chroma-db/` is opened, never recreated, so documents survive restarts and nothing is re-embedded when you ask a question.
- `ingestion.py` is your Code 1. Each chunk is stored with `filename` and `page` (1-based) metadata.
- `retrieval.py` is your Code 2. The retriever gets `filter={"filename": ...}` inside `search_kwargs`, which Chroma applies while fetching the `fetch_k` candidates, so MMR only ever sees the selected PDF's chunks.
- A PDF's filename is its ID. Uploading a second file with the same name is rejected (delete the old one first).

## Limits

- Scanned/image-only PDFs have no text and are rejected (no OCR).
- Chat history lives in the browser and is lost on refresh.
- Single user, no authentication.
