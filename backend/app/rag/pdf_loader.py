import pypdf
import os

def extract_text_from_pdf(file_path: str) -> str:
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")
    
    reader = pypdf.PdfReader(file_path)
    text = "".join([page.extract_text() + "\n" for page in reader.pages if page.extract_text()])
    
    return text.strip()