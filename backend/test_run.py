import os
from dotenv import load_dotenv
from app.rag.pdf_loader import extract_text_from_pdf
from app.rag.chunker import chunk_text
from app.rag.embedder import create_embeddings
from app.rag.retriever import retrieve_relevant_chunks
from app.rag.generator import build_context_and_generate


load_dotenv()

pdf_path ="Put your PDF path here"
job_description = "Software Engineer with experience in Python, AI, and databases"

print("1. Reading PDF (Knowledge Base)...")
extracted_text = extract_text_from_pdf(pdf_path)

print("2. Chunking text...")
chunks = chunk_text(extracted_text, chunk_size=500, overlap=50)

print("3. Generating Embeddings Storage...")
embeddings = create_embeddings(chunks)

print("4. Retrieving relevant chunks...")
# هنجيب أحسن قطعتين ليهم علاقة بالوظيفة
relevant_chunks = retrieve_relevant_chunks(job_description, chunks, embeddings, top_k=2)

print("5. Context Building & Generation (AI is thinking...)...\n")
# بنبعت الوظيفة والقطع للموديل عشان يكتب التقرير
final_report = build_context_and_generate(job_description, relevant_chunks)

print("="*50)
print("🤖 AI HR REPORT:")
print("="*50)
print(final_report)
print("="*50)