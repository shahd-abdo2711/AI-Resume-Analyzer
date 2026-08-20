from app.rag.main_pipeline import run_rag

if __name__ == "__main__":
    # 1. السؤال اللي هنجرب بيه
    my_query = "I am missing Docker and Kubernetes skills, what should I do?"
    
    print("⏳ Running RAG Pipeline... Please wait...")
    
    # 2. تشغيل الـ Pipeline
    result = run_rag(my_query)
    
    # 3. طباعة النتيجة
    print("\n" + "="*50)
    print("  (Answer):")
    print("="*50)
    print(result.get("answer"))
    
    print("\n" + "="*50)
    print("📚 (Retrieved Context):")
    print("="*50)
    print(result.get("context"))