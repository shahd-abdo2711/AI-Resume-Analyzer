from pathlib import Path
from app.rag.chunker import chunk_text
from app.rag.embedder import create_embeddings
from app.rag.retriever import retrieve_relevant_chunks
from app.rag.generator import build_context_and_generate


def run_rag(query: str) -> dict:
    base_dir = "app/knowledge_base"
    base_path = Path(base_dir)
    
    if not base_path.exists():
        return {
            "answer": "Knowledge base directory not found.",
            "context": ""
        }

    all_chunks = []
    
    # 1. قراءة الملفات من الفولدرات الفرعية (jobs, skills, career, resources) وتقطيعها
    for folder in base_path.iterdir():
        if folder.is_dir():
            for file_path in folder.glob("*.*"):
                if file_path.suffix in ['.txt', '.md']:
                    try:
                        with open(file_path, 'r', encoding='utf-8') as f:
                            text = f.read()
                            file_chunks = chunk_text(text)
                            all_chunks.extend(file_chunks)
                    except Exception as e:
                        print(f"Error reading {file_path}: {e}")

    if not all_chunks:
        return {
            "answer": "No documents found in knowledge base.",
            "context": ""
        }

    # 2. عمل Embeddings لكل الـ chunks
    embeddings = create_embeddings(all_chunks)

    # 3. استرجاع أهم الأجزاء المطابقة لسؤال المستخدم
    relevant_chunks = retrieve_relevant_chunks(
        query,
        all_chunks,
        embeddings,
        top_k=2
    )

    # 4. بناء الـ Context وتوليد الإجابة
    result = build_context_and_generate(
        query,
        relevant_chunks
    )

    return result