import re
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from ingestion import delete_vectors, ingest_pdf
from retrieval import ask
from store import UPLOAD_DIR, get_vectorstore


@asynccontextmanager
async def lifespan(app: FastAPI):
    UPLOAD_DIR.mkdir(exist_ok=True)
    get_vectorstore()  # load the embedding model and open ChromaDB once, at startup
    yield


app = FastAPI(title="DocuMind", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def safe_filename(name: str) -> str:
    """Strip any path and odd characters so the name is safe to use on disk."""
    base = Path((name or "").replace("\\", "/")).name
    return re.sub(r"[^\w.\- ()]", "_", base).strip()


class ChatRequest(BaseModel):
    question: str
    filename: str  # the currently selected PDF


# Plain `def` endpoints run in FastAPI's threadpool, so slow embedding/LLM calls
# do not block other requests.

@app.post("/upload")
def upload(file: UploadFile = File(...)):
    filename = safe_filename(file.filename)
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Only PDF files are supported.")

    path = UPLOAD_DIR / filename
    if path.exists():
        raise HTTPException(409, f"'{filename}' is already uploaded. Delete it first to re-upload.")

    content = file.file.read()
    if not content.startswith(b"%PDF-"):
        raise HTTPException(400, "This file is not a valid PDF.")

    path.write_bytes(content)
    try:
        result = ingest_pdf(str(path), filename)
    except ValueError as e:
        path.unlink(missing_ok=True)
        raise HTTPException(422, str(e))
    except Exception:
        path.unlink(missing_ok=True)
        delete_vectors(filename)
        raise HTTPException(422, "Could not read this PDF. It may be corrupted or encrypted.")

    return {"message": f"'{filename}' uploaded and indexed.", "filename": filename, **result}


@app.post("/chat")
def chat(req: ChatRequest):
    question = req.question.strip()
    filename = safe_filename(req.filename)
    if not question:
        raise HTTPException(400, "Question cannot be empty.")
    if not filename or not (UPLOAD_DIR / filename).exists():
        raise HTTPException(404, "Document not found.")
    try:
        return ask(question, filename)
    except Exception as e:
        name = type(e).__name__
        if name == "RateLimitError":
            raise HTTPException(429, "Groq rate limit reached. Try again in a moment.")
        if name in ("AuthenticationError", "GroqError"):
            raise HTTPException(500, "Groq API key is missing or invalid. Check backend/.env.")
        raise HTTPException(502, "The language model request failed. Please try again.")


@app.get("/documents")
def list_documents():
    pdfs = sorted(UPLOAD_DIR.glob("*.pdf"), key=lambda p: p.stat().st_mtime, reverse=True)
    return [{"filename": p.name, "size": p.stat().st_size} for p in pdfs]


@app.delete("/documents/{filename}")
def delete_document(filename: str):
    name = safe_filename(filename)
    path = UPLOAD_DIR / name
    if not name or not path.exists():
        raise HTTPException(404, "Document not found.")
    delete_vectors(name)
    path.unlink()
    return {"message": f"'{name}' deleted."}
