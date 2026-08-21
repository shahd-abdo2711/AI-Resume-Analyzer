from pathlib import Path
from app.rag.chunker import chunk_text
from app.rag.embedder import create_embeddings
from app.rag.retriever import retrieve_relevant_chunks
from app.rag.generator import build_context_and_generate

_all_chunks = None
_embeddings = None


def _load_knowledge_base():
    base_path = Path("app/knowledge_base")

    if not base_path.exists():
        return [], None

    all_chunks = []
    for folder in base_path.iterdir():
        if folder.is_dir():
            for file_path in folder.glob("*.*"):
                if file_path.suffix in ['.txt', '.md']:
                    try:
                        with open(file_path, 'r', encoding='utf-8') as f:
                            text = f.read()
                            all_chunks.extend(chunk_text(text))
                    except Exception as e:
                        print(f"Error reading {file_path}: {e}")

    if not all_chunks:
        return [], None

    embeddings = create_embeddings(all_chunks)
    return all_chunks, embeddings


def run_rag(query: str) -> dict:
    global _all_chunks, _embeddings

    if _all_chunks is None:
        _all_chunks, _embeddings = _load_knowledge_base()

    if not _all_chunks:
        return {
            "answer": "No documents found in knowledge base.",
            "context": ""
        }

    relevant_chunks = retrieve_relevant_chunks(
        query,
        _all_chunks,
        _embeddings,
        top_k=2
    )

    return build_context_and_generate(query, relevant_chunks)