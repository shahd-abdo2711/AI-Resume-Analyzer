import os
from dotenv import load_dotenv
from huggingface_hub import InferenceClient

load_dotenv()

client = InferenceClient(
    token=os.getenv("HF_TOKEN")
)

def build_context_and_generate(query: str, relevant_chunks: list) -> dict:
    """
    Build the RAG context from retrieved chunks
    and generate an answer using the LLM.
    """

    if not relevant_chunks:
        return {
            "answer": "No relevant information found in the knowledge base.",
            "context": ""
        }

    context = "\n\n---\n\n".join(relevant_chunks)

    messages = [
        {
            "role": "system",
            "content": (
                "You are an AI Career Assistant. "
                "Use ONLY the provided knowledge base to answer the user. "
                "FORMATTING RULES:\n"
                "1. Provide a step-by-step 'Study Roadmap'.\n"
                "2. Provide specific 'Recommended Resources' (courses, books, tools).\n"
                "3. Do NOT include conversational filler, greetings, or repeat the missing skills.\n"
                "4. Keep the steps and resources concise and organized in bullet points."
            )
        },
        {
            "role": "user",
            "content": (
                f"Knowledge Base Context:\n{context}\n\n"
                f"User Query:\n{query}\n\n"
                "Provide the Roadmap and Resources based on the context."
            )
        }
    ]

    try:
        response = client.chat_completion(
            messages=messages,
            model="meta-llama/Llama-3.1-8B-Instruct",
            max_tokens=300,
            temperature=0.1
        )

        content = response.choices[0].message.content

        if content is None:
            answer = "Sorry, the model returned an empty response. Please try again."
        else:
            answer = content.strip()

        return {
            "answer": answer,
            "context": context
        }

    except Exception as e:
        print(f"\n[ERROR] HuggingFace Error Details: {str(e)}\n")
        return {
            "answer": "Error generating answer.",
            "context": context,
            "error": str(e)
        }