"""Embedding model and ChromaDB, created once and shared by ingestion and retrieval."""
import os
import sys
import types

os.environ.setdefault("ANONYMIZED_TELEMETRY", "False")

# Some Windows machines block the compiled gRPC DLL ("Application Control policy").
# ChromaDB only needs it for optional telemetry export, which this app never uses,
# so if gRPC cannot load we substitute an empty stand-in before ChromaDB imports it.
try:
    import grpc  # noqa: F401
except ImportError:
    _name = "opentelemetry.exporter.otlp.proto.grpc.trace_exporter"
    _stub = types.ModuleType(_name)

    class OTLPSpanExporter:  # never instantiated: telemetry export is not enabled
        def __init__(self, *args, **kwargs):
            raise RuntimeError("gRPC is unavailable on this machine")

    _stub.OTLPSpanExporter = OTLPSpanExporter
    sys.modules[_name] = _stub

from pathlib import Path

from dotenv import load_dotenv
from langchain_chroma import Chroma
from langchain_core.embeddings import Embeddings
from langchain_huggingface import HuggingFaceEmbeddings

BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads"
CHROMA_DIR = BASE_DIR / "Chroma-db"

load_dotenv(BASE_DIR / ".env")

_embedding_model = None
_vectorstore = None


class OnnxMiniLMEmbeddings(Embeddings):
    """all-MiniLM-L6-v2 via ChromaDB's built-in ONNX runtime (no PyTorch needed).

    Same model weights, 256-token truncation, mean pooling and normalisation as the
    sentence-transformers version. Used only if PyTorch cannot be loaded.
    """

    def __init__(self):
        from chromadb.utils.embedding_functions import ONNXMiniLM_L6_V2

        self._ef = ONNXMiniLM_L6_V2()

    def embed_documents(self, texts):
        return [v.tolist() for v in self._ef(texts)]

    def embed_query(self, text):
        return self.embed_documents([text])[0]


def _make_embeddings() -> Embeddings:
    try:
        return HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
    except ImportError:
        print("PyTorch could not be loaded; using the ONNX build of all-MiniLM-L6-v2 instead.")
        return OnnxMiniLMEmbeddings()


def get_vectorstore() -> Chroma:
    global _embedding_model, _vectorstore
    if _vectorstore is None:
        _embedding_model = _make_embeddings()
        # Opens the existing database if it is there; never recreates it.
        _vectorstore = Chroma(
            persist_directory=str(CHROMA_DIR),
            embedding_function=_embedding_model,
        )
    return _vectorstore