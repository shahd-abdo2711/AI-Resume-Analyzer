from app.rag.main_pipeline import run_rag

if __name__ == "__main__":
    
    my_query = "What are the essential skills, tools, and roadmap to become a Machine Learning Engineer?"
    
    print("⏳ Running RAG Pipeline... Please wait...")
    
    result = run_rag(my_query)
    
    
    print("\n" + "="*50)
    print("  (Answer):")
    print("="*50)
    print(result.get("answer"))
    
    print("\n" + "="*50)
    print("📚 (Retrieved Context):")
    print("="*50)
    print(result.get("context"))





    