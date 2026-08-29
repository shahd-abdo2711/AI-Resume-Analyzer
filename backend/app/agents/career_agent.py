import json
import re
from huggingface_hub import InferenceClient
from app.core.config import HF_TOKEN

client = InferenceClient(api_key=HF_TOKEN) if HF_TOKEN else None


class CareerAgent:

    def generate_improvement_plan(self, analysis_data: dict) -> dict:
        job_title = analysis_data.get("job_title") or "Engineering & Tech Specialist"
        tech_skills = analysis_data.get("technical") or analysis_data.get("skills") or []
        soft_skills = analysis_data.get("soft") or analysis_data.get("soft_skills") or []
        summary = analysis_data.get("summary") or ""

        if client:
            try:
                prompt = f"""
You are an expert AI Career Advisor & ATS Optimization Agent.

Generate a highly tailored 6-month Career Improvement Plan & Growth Roadmap for the candidate.

Candidate Profile:
- Target Job Title: {job_title}
- Existing Technical Skills: {', '.join(tech_skills[:12]) if tech_skills else 'Basic technical skills'}
- Existing Soft Skills: {', '.join(soft_skills[:6]) if soft_skills else 'General soft skills'}
- Executive Summary: {summary[:300]}

Return ONLY a valid JSON object matching this schema:
{{
    "missing_skills": [
        {{
            "skill": "Skill Name",
            "priority": "High | Medium | Low",
            "progress": 40,
            "reason": "Clear explanation why this skill is needed for {job_title} roles."
        }}
    ],
    "certifications": [
        {{
            "name": "Certification Name",
            "provider": "Issuing Provider",
            "duration": "Duration (e.g. 6-8 weeks)",
            "impact": "High | Medium"
        }}
    ],
    "courses": [
        {{
            "name": "Course Title",
            "provider": "Learning Platform",
            "length": "Course Length (e.g. 15h)",
            "score_boost": 8
        }}
    ],
    "roadmap": [
        {{
            "step": "Month 1",
            "title": "Phase 1 Goal",
            "desc": "Actionable steps to build foundational capability."
        }},
        {{
            "step": "Month 2–3",
            "title": "Phase 2 Goal",
            "desc": "Actionable steps to implement projects."
        }},
        {{
            "step": "Month 4",
            "title": "Phase 3 Goal",
            "desc": "Actionable steps for deployment."
        }},
        {{
            "step": "Month 5–6",
            "title": "Phase 4 Goal",
            "desc": "Actionable steps for career placement."
        }}
    ],
    "advisor_note": "Strategic career recommendation specifically for this candidate."
}}
"""
                response = client.chat.completions.create(
                    model="meta-llama/Llama-3.1-8B-Instruct",
                    messages=[
                        {
                            "role": "system",
                            "content": "You are a JSON API. You ONLY return valid JSON."
                        },
                        {
                            "role": "user",
                            "content": prompt
                        }
                    ],
                    temperature=0.2,
                    max_tokens=1500,
                    timeout=8.0
                )
                content = response.choices[0].message.content.strip()
                content = content.replace("```json", "").replace("```", "").strip()
                match = re.search(r"\{.*\}", content, re.DOTALL)
                if match:
                    parsed = json.loads(match.group())
                    if parsed.get("missing_skills") and parsed.get("roadmap"):
                        return parsed
            except Exception as e:
                print(f"[ERROR] HuggingFace API error in CareerAgent: {e}")

        return self._fallback_plan(job_title, tech_skills)

    def _fallback_plan(self, job_title: str, tech_skills: list) -> dict:
        title_lower = (job_title or "").lower()
        skills_str = " ".join(tech_skills).lower()

        if any(k in title_lower for k in ["frontend", "react", "web", "ui"]):
            has_ts = "typescript" in skills_str
            has_next = "next" in skills_str
            has_testing = "jest" in skills_str or "testing" in skills_str

            missing = [
                {
                    "skill": "Advanced TypeScript & Design Patterns" if not has_ts else "State Management (Zustand / Redux Toolkit)",
                    "priority": "High",
                    "progress": 35,
                    "reason": "Crucial for modern frontend architecture and strongly-typed component libraries."
                },
                {
                    "skill": "Next.js App Router & SSR Performance" if not has_next else "Micro-Frontend Architecture",
                    "priority": "High",
                    "progress": 42,
                    "reason": "Required in 85% of modern Frontend & Full Stack Job postings."
                },
                {
                    "skill": "Automated Testing (Jest & React Testing Library)" if not has_testing else "Web Performance & Core Web Vitals Optimization",
                    "priority": "Medium",
                    "progress": 50,
                    "reason": "Essential for building production-grade frontend applications."
                },
                {
                    "skill": "CI/CD & Cloud Deployment (Vercel / Docker)",
                    "priority": "Medium",
                    "progress": 60,
                    "reason": "Automates deployment pipelines and improves delivery speed."
                }
            ]

            certs = [
                {"name": "Meta Frontend Developer Professional Certificate", "provider": "Coursera / Meta", "duration": "6–8 weeks", "impact": "High"},
                {"name": "AWS Certified Cloud Practitioner", "provider": "Amazon Web Services", "duration": "4 weeks", "impact": "High"},
                {"name": "React Developer Certification", "provider": "Meta / Coursera", "duration": "4 weeks", "impact": "Medium"}
            ]

            courses = [
                {"name": "Next.js & React - The Complete Guide", "provider": "Udemy / Academind", "length": "25h", "score_boost": 8},
                {"name": "Total TypeScript Pro Workshop", "provider": "Matt Pocock", "length": "14h", "score_boost": 7},
                {"name": "Frontend Web Performance Masterclass", "provider": "Frontend Masters", "length": "10h", "score_boost": 5}
            ]

            roadmap = [
                {"step": "Month 1", "title": "TypeScript & Strict Type Systems", "desc": f"Upgrade existing JavaScript/React projects with strict TypeScript interfaces and generic types."},
                {"step": "Month 2–3", "title": "Next.js SSR & Server Components", "desc": "Build full-stack Next.js applications featuring Server Actions, App Router, and RTK Query integration."},
                {"step": "Month 4", "title": "Automated Testing & Web Vitals", "desc": "Implement unit testing with Jest and optimize Core Web Vitals for maximum performance."},
                {"step": "Month 5–6", "title": "Production Deployment & Job Placement", "desc": f"Deploy projects to Vercel/AWS, optimize resume keywords for {job_title} roles, and target 90%+ ATS matches."}
            ]

            note = f"Focus on mastering Next.js SSR and TypeScript patterns — this combination represents the highest demand for {job_title} positions."

        elif any(k in title_lower for k in ["electrical", "power", "machines", "control"]):
            missing = [
                {
                    "skill": "ETAP Power System Analysis & Short Circuit Calculations",
                    "priority": "High",
                    "progress": 30,
                    "reason": "Essential software for electrical distribution and protection system modeling."
                },
                {
                    "skill": "PLC & SCADA Industrial Automation",
                    "priority": "High",
                    "progress": 40,
                    "reason": "Key requirement for power generation and industrial control engineering."
                },
                {
                    "skill": "Revit MEP & BIM Modeling for Electrical Systems",
                    "priority": "Medium",
                    "progress": 48,
                    "reason": "Standard tool for building service engineering and MEP consultancy firms."
                },
                {
                    "skill": "Earthing & Lightning Protection System Design (IEC Standard)",
                    "priority": "Medium",
                    "progress": 58,
                    "reason": "Required for substation and industrial facility compliance."
                }
            ]

            certs = [
                {"name": "PMP - Project Management Professional", "provider": "PMI", "duration": "8–10 weeks", "impact": "High"},
                {"name": "FE Electrical and Computer Exam Certification", "provider": "NCEES", "duration": "12 weeks", "impact": "High"},
                {"name": "Certified Power System Protection Specialist", "provider": "IEEE", "duration": "6 weeks", "impact": "Medium"}
            ]

            courses = [
                {"name": "ETAP Power Electrical Engineering Course", "provider": "Udemy", "length": "18h", "score_boost": 9},
                {"name": "PLC Programming from Scratch (Siemens S7)", "provider": "RealPars", "length": "20h", "score_boost": 7},
                {"name": "Revit MEP Electrical Design Masterclass", "provider": "Autodesk Academy", "length": "15h", "score_boost": 6}
            ]

            roadmap = [
                {"step": "Month 1", "title": "ETAP Power Simulation", "desc": "Perform load flow analysis, short circuit calculations, and protection coordination in ETAP."},
                {"step": "Month 2–3", "title": "PLC & Industrial Automation", "desc": "Learn ladder logic programming and SCADA interface integration for industrial plants."},
                {"step": "Month 4", "title": "Revit MEP & BIM Workflows", "desc": "Model electrical distribution, lighting layouts, and cable trays in 3D BIM environment."},
                {"step": "Month 5–6", "title": "Consultancy Projects & Placement", "desc": f"Complete a comprehensive building electrical design project and apply for senior {job_title} roles."}
            ]

            note = "Pairing ETAP simulation expertise with Revit MEP 3D modeling significantly boosts your ATS score for top consultancy and EPC firms."

        elif any(k in title_lower for k in ["data", "ai", "machine learning", "nlp"]):
            missing = [
                {
                    "skill": "MLOps & Containerized Model Deployment (FastAPI / Docker)",
                    "priority": "High",
                    "progress": 35,
                    "reason": "Required in over 80% of production AI & Data Science job descriptions."
                },
                {
                    "skill": "Large Language Models & RAG Architectures (LangChain / LlamaIndex)",
                    "priority": "High",
                    "progress": 40,
                    "reason": "Top skill requested for modern AI & Generative AI engineering roles."
                },
                {
                    "skill": "Big Data Processing (PySpark & Distributed SQL)",
                    "priority": "Medium",
                    "progress": 52,
                    "reason": "Essential for processing enterprise datasets at scale."
                },
                {
                    "skill": "Experiment Tracking & Registry (MLflow / Weights & Biases)",
                    "priority": "Low",
                    "progress": 65,
                    "reason": "Differentiates lead AI candidates in production environments."
                }
            ]

            certs = [
                {"name": "AWS Certified Machine Learning Specialty", "provider": "Amazon Web Services", "duration": "8 weeks", "impact": "High"},
                {"name": "Deep Learning Specialization", "provider": "DeepLearning.AI / Coursera", "duration": "8 weeks", "impact": "High"},
                {"name": "Google Professional Data Engineer", "provider": "Google Cloud", "duration": "6 weeks", "impact": "Medium"}
            ]

            courses = [
                {"name": "MLOps Engineering Specialization", "provider": "Coursera / DeepLearning.AI", "length": "20h", "score_boost": 9},
                {"name": "Building LLM Applications with LangChain", "provider": "DeepLearning.AI", "length": "12h", "score_boost": 8},
                {"name": "PySpark & Big Data Processing", "provider": "Udemy", "length": "15h", "score_boost": 6}
            ]

            roadmap = [
                {"step": "Month 1", "title": "Model Packaging & REST API Integration", "desc": "Wrap trained ML/NLP models into async FastAPI microservices and containerize with Docker."},
                {"step": "Month 2–3", "title": "RAG & LLM Application Development", "desc": "Build vector-search retrieval-augmented generation pipelines using LangChain and ChromaDB."},
                {"step": "Month 4", "title": "MLOps & CI/CD Pipelines", "desc": "Set up automated ML pipelines, model monitoring, and experiment tracking with MLflow."},
                {"step": "Month 5–6", "title": "Cloud AI Deployment & Portfolio", "desc": f"Deploy end-to-end AI applications to AWS/GCP and target high-yield {job_title} positions."}
            ]

            note = "Prioritize MLOps model packaging and Docker before certifications — demonstrating deployed production models turns interviews into offers."

        else:
            missing = [
                {
                    "skill": "Advanced Technical System Architecture",
                    "priority": "High",
                    "progress": 38,
                    "reason": f"Core competency required for senior {job_title} responsibilities."
                },
                {
                    "skill": "Cloud Infrastructure & Containerization (Docker / AWS)",
                    "priority": "High",
                    "progress": 45,
                    "reason": "Standard requirement across modern engineering domains."
                },
                {
                    "skill": "Agile & Project Management Methodologies",
                    "priority": "Medium",
                    "progress": 55,
                    "reason": "Enhances cross-functional leadership and team productivity."
                }
            ]

            certs = [
                {"name": "AWS Certified Solutions Architect", "provider": "AWS", "duration": "8 weeks", "impact": "High"},
                {"name": "PMP - Project Management Professional", "provider": "PMI", "duration": "10 weeks", "impact": "High"}
            ]

            courses = [
                {"name": "System Architecture & High Availability Design", "provider": "Coursera", "length": "16h", "score_boost": 8},
                {"name": "Docker & Cloud Infrastructure", "provider": "Udemy", "length": "14h", "score_boost": 7}
            ]

            roadmap = [
                {"step": "Month 1–2", "title": "Core Technical Mastery", "desc": f"Strengthen core technical capabilities and system design fundamentals for {job_title}."},
                {"step": "Month 3–4", "title": "Hands-on System Projects", "desc": "Implement scalable technical projects and quantify business impact in project descriptions."},
                {"step": "Month 5–6", "title": "Cloud Deployment & Career Placement", "desc": "Deploy solution portfolio online and optimize ATS resume keyword alignment."}
            ]

            note = f"Focus on building 2 high-impact projects that demonstrate end-to-end technical execution for {job_title}."

        return {
            "missing_skills": missing,
            "certifications": certs,
            "courses": courses,
            "roadmap": roadmap,
            "advisor_note": note
        }
