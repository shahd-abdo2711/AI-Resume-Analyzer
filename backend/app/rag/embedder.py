from huggingface_hub import InferenceClient
from dotenv import load_dotenv 
import os 

load_dotenv()


client = InferenceClient(token=os.getenv("HF_TOKEN"))

def create_embeddings(chunks: list):
    if not chunks:
        return []
    
    embeddings = []
    
    for chunk in chunks:
        embedding = client.feature_extraction(
            chunk,
            model="sentence-transformers/all-MiniLM-L6-v2"
        )
        embeddings.append(embedding)
        
    return embeddings