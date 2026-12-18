"""PDF -> pages -> chunks -> embeddings -> ChromaDB (your Code 1, as functions)."""
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter

from store import get_vectorstore


def ingest_pdf(file_path: str, filename: str) -> dict:
    docs = PyPDFLoader(file_path).load()

    if not any(d.page_content.strip() for d in docs):
        raise ValueError("No readable text found in this PDF (it may be a scanned image).")

    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
    chunks = splitter.split_documents(docs)

    for chunk in chunks:
        # PyPDFLoader pages start at 0; store the page number a reader would use.
        chunk.metadata = {"filename": filename, "page": chunk.metadata.get("page", 0) + 1}

    get_vectorstore().add_documents(chunks)
    return {"pages": len(docs), "chunks": len(chunks)}


def delete_vectors(filename: str) -> None:
    get_vectorstore().delete(where={"filename": filename})
