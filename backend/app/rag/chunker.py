def chunk_text(text: str, chunk_size: int = 500, overlap: int = 50) -> list:
    if not text:
        return []
    
    chunks = []
    step = chunk_size - overlap
    if step <= 0:
        step = chunk_size  
        
    for i in range(0, len(text), step):
        chunk = text[i:i + chunk_size]
        chunks.append(chunk)
        
    return chunks