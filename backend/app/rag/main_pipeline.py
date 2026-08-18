from app.rag.pdf_loader import extract_text_from_pdf
from app.rag.chunker import chunk_text
from app.rag.embedder import create_embeddings
from app.rag.retriever import retrieve_relevant_chunks
from app.rag.generator import build_context_and_generate

def evaluate_resume_for_job(file_path: str, job_description: str) -> dict:
    
    full_text = extract_text_from_pdf(file_path)
    
    chunks = chunk_text(full_text)
    
    embeddings = create_embeddings(chunks)
    
    relevant_chunks = retrieve_relevant_chunks(job_description, chunks, embeddings)
    
    evaluation_result = build_context_and_generate(job_description, relevant_chunks)
    
    return evaluation_result