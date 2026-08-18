import os
import json
import re
from huggingface_hub import InferenceClient
from dotenv import load_dotenv

load_dotenv()
client = InferenceClient(token=os.getenv("HF_TOKEN"))

def build_context_and_generate(query: str, relevant_chunks: list) -> dict:
    if not relevant_chunks:
        return {"match_score": 0.0, "match_report": "No relevant information found."}

    context = "\n\n---\n\n".join(relevant_chunks)

    messages = [
        {
            "role": "system", 
            "content": (
                "You are an expert HR assistant. Evaluate the candidate based ONLY on the provided context. "
                "You MUST respond ONLY with a valid JSON object. "
                "The JSON object must have exactly two keys: "
                "'match_score' (a number between 0 and 100 representing how well the context matches the job), and "
                "'match_report' (a concise text explaining the strengths and missing requirements)."
            )
        },
        {
            "role": "user", 
            "content": f"Context (Resume Excerpts):\n{context}\n\nJob Description:\n{query}\n\nProvide the evaluation in strict JSON format:"
        }
    ]

    response = client.chat_completion(
        messages=messages,
        model="Qwen/Qwen2.5-7B-Instruct",
        max_tokens=300,
        temperature=0.1
    )
    
    output_text = response.choices[0].message.content.strip()
    
    try:
        match = re.search(r'```(?:json)?\s*(\{.*?\})\s*```', output_text, re.DOTALL)
        if match:
            output_text = match.group(1)
        
        result = json.loads(output_text)
        return {
            "match_score": float(result.get("match_score", 0.0)),
            "match_report": str(result.get("match_report", "No report generated."))
        }
    except Exception as e:
        return {
            "match_score": 0.0,
            "match_report": output_text
        }