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
                "You are an AI Career Assistant in a job recommendation system. "
                "Use the provided knowledge base context to answer the user's query. "
                "The context may contain information about job roles, required skills, "
                "certifications, courses, career paths, and learning resources. "
                "Use ONLY the information available in the context. "
                "Do not invent, assume, or add information that is not supported by the context. "
                "If the context does not contain enough information, clearly state that. "
                "Give a clear, concise, and useful answer. "
                "When possible, organize skills, certifications, courses, or recommendations "
                "as bullet points."
            )
        },
        {
            "role": "user",
            "content": (
                f"Knowledge Base Context:\n{context}\n\n"
                f"User Query:\n{query}\n\n"
                "Answer based only on the provided knowledge base."
            )
        }
    ]

    try:
        response = client.chat_completion(
            messages=messages,
            model="meta-llama/Llama-3.1-8B-Instruct",  # تم التغيير هنا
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
        print(f"\n🚨 HuggingFace Error Details: {str(e)}\n")
        return {
            "answer": "Error generating answer.",
            "context": context,
            "error": str(e)
        }