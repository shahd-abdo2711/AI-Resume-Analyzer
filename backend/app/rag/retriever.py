import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from app.rag.embedder import create_embeddings

def retrieve_relevant_chunks(query: str, chunks: list, embeddings: list, top_k: int = 2) -> list:
    if not chunks or not embeddings:
        return []

    
    query_embedding = create_embeddings([query])
    
    query_embedding = np.array(query_embedding).reshape(1, -1)
    chunk_embeddings_array = np.array(embeddings)

    
    similarities = cosine_similarity(query_embedding, chunk_embeddings_array)[0]

    top_indices = np.argsort(similarities)[::-1][:top_k]

    relevant_chunks = [chunks[i] for i in top_indices]
    
    return relevant_chunks