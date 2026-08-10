import os
from huggingface_hub import InferenceClient
from dotenv import load_dotenv

load_dotenv()
client = InferenceClient(token=os.getenv("HF_TOKEN"))

def build_context_and_generate(query: str, relevant_chunks: list) -> str:
    if not relevant_chunks:
        return "No relevant information found."

    context = "\n\n---\n\n".join(relevant_chunks)

    messages = [
        {
            "role": "system", 
            "content": "You are an expert HR assistant. Evaluate the candidate based ONLY on the provided context. Be concise."
        },
        {
            "role": "user", 
            "content": f"Context (Resume Excerpts):\n{context}\n\nJob Description:\n{query}\n\nProvide the evaluation:"
        }
    ]

    response = client.chat_completion(
        messages=messages,
        model="Qwen/Qwen2.5-7B-Instruct",
        max_tokens=250,
        temperature=0.7
    )
    
    return response.choices[0].message.content