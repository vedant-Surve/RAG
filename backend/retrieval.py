"""MMR retrieval + Groq answer (your Code 2, restricted to one selected PDF)."""
from langchain_core.prompts import ChatPromptTemplate
from langchain_groq import ChatGroq

from store import get_vectorstore

prompt = ChatPromptTemplate.from_messages([
    ("system", """You are a helpful AI assistant.

Use ONLY the provided context to answer the question.

If the answer is not present in the context,
say: "I could not find the answer in the document."

Use Markdown formatting where it helps readability.
"""),
    ("human", """Context:
{context}

Question:
{question}
"""),
])

_llm = None


def get_llm() -> ChatGroq:
    global _llm
    if _llm is None:
        _llm = ChatGroq(model="openai/gpt-oss-120b")  # reads GROQ_API_KEY from .env
    return _llm


def ask(question: str, filename: str) -> dict:
    retriever = get_vectorstore().as_retriever(
        search_type="mmr",
        search_kwargs={
            "k": 4,
            "fetch_k": 10,
            "lambda_mult": 0.5,
            # Applied inside the Chroma query, so only this PDF's chunks are candidates.
            "filter": {"filename": filename},
        },
    )
    retrieved_docs = retriever.invoke(question)

    if not retrieved_docs:
        return {"answer": "I could not find the answer in the document.", "sources": []}

    context = "\n\n".join([doc.page_content for doc in retrieved_docs])
    final_prompt = prompt.invoke({"context": context, "question": question})
    response = get_llm().invoke(final_prompt)

    sources = sorted({doc.metadata.get("page") for doc in retrieved_docs if doc.metadata.get("page")})
    return {"answer": response.content, "sources": [{"filename": filename, "page": p} for p in sources]}
