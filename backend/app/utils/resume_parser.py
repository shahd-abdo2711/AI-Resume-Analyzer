import pdfplumber
from docx import Document
try:
    import pypdf
except ImportError:
    pypdf = None


def extract_text(file_path: str) -> str:
    file_lower = file_path.lower()

    if file_lower.endswith(".pdf"):
        text = ""
        try:
            with pdfplumber.open(file_path) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
        except Exception as e:
            print(f"[WARNING] pdfplumber error on {file_path}: {e}")

        # Fallback to pypdf if pdfplumber extracted nothing or failed
        if not text.strip() and pypdf:
            try:
                reader = pypdf.PdfReader(file_path)
                for page in reader.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
            except Exception as e:
                print(f"[WARNING] pypdf error on {file_path}: {e}")

        return text.strip()

    elif file_lower.endswith(".docx") or file_lower.endswith(".doc"):
        doc = Document(file_path)
        text_lines = []

        for paragraph in doc.paragraphs:
            if paragraph.text.strip():
                text_lines.append(paragraph.text.strip())

        # Extract text from docx tables
        for table in doc.tables:
            for row in table.rows:
                row_cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if row_cells:
                    text_lines.append(" | ".join(row_cells))

        return "\n".join(text_lines)

    else:
        raise ValueError("Unsupported file type. Only PDF and DOCX files are supported.")