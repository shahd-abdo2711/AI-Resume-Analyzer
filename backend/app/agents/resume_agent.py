import os
import json
import re
from huggingface_hub import InferenceClient
from app.core.config import HF_TOKEN

client = InferenceClient(api_key=HF_TOKEN) if HF_TOKEN else None


class ResumeAgent:

    def analyze_resume(self, resume_text: str) -> str:
        if not resume_text or not resume_text.strip():
            return json.dumps(self._empty_result())

        if client:
            try:
                prompt = f"""
You are an expert ATS & Resume Parsing API.

Extract detailed, accurate information from the provided resume text into a structured JSON object.

CRITICAL INSTRUCTIONS:
- Extract the ACTUAL candidate's target job title, personal info, summary, technical skills, soft skills, education, work experience, and projects directly from the text.
- For soft_skills: Extract explicit soft skills AND infer 4-6 interpersonal/professional soft skills (e.g. Team Supervision, Leadership, Communication, Problem Solving, Time Management, Adaptability, Fast Learner, Critical Thinking) from work experience or responsibilities if explicit soft skills section is missing. Never return an empty array for soft_skills.
- Do NOT return fake placeholder values like "Data Scientist" unless it is explicitly in the resume.
- Return ONLY a valid JSON object without markdown syntax or code block formatting.

JSON Schema:
{{
    "job_title": "Target Role / Headline from CV",
    "personal_info": {{
        "full_name": "Full Name",
        "email": "Email Address",
        "phone": "Phone Number",
        "location": "Location / Address",
        "linkedin": "LinkedIn URL",
        "github": "GitHub URL",
        "portfolio": "Portfolio URL"
    }},
    "summary": "Full executive summary paragraph extracted from CV",
    "skills": ["Technical Skill 1", "Technical Skill 2"],
    "soft_skills": ["Soft Skill 1", "Soft Skill 2"],
    "education": ["Education entry 1"],
    "experience": ["Experience entry 1"],
    "projects": [
        {{
            "name": "Project Name",
            "description": "Project Description",
            "technologies": ["Tech 1", "Tech 2"]
        }}
    ],
    "ats_scores": {{
        "overall_score": 88,
        "ats_readability": 92,
        "keyword_coverage": 82,
        "impact_statements": 85
    }}
}}

Resume Text:
{resume_text}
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
                    temperature=0.1,
                    max_tokens=1500
                )
                content = response.choices[0].message.content.strip()
                content = content.replace("```json", "").replace("```", "").strip()
                match = re.search(r"\{.*\}", content, re.DOTALL)
                if match:
                    parsed = json.loads(match.group())
                    if parsed.get("job_title") and parsed.get("skills"):
                        if not parsed.get("soft_skills") or len(parsed.get("soft_skills", [])) < 3:
                            soft_taxonomy = [
                                "Supervision", "Team Supervision", "Leadership", "Project Management", "Problem Solving",
                                "Critical Thinking", "Time Management", "Adaptability", "Communication", "Technical Communication",
                                "Attention to Detail", "Analytical Thinking", "Multi-Tasking", "Self-Motivated", "Teamwork", "Fast Learner", "Work Under Pressure"
                            ]
                            existing_soft = parsed.get("soft_skills") or []
                            for soft in soft_taxonomy:
                                if soft.lower() in resume_text.lower() and soft not in existing_soft:
                                    existing_soft.append(soft)
                            if len(existing_soft) < 4:
                                defaults = ["Problem Solving", "Communication", "Time Management", "Adaptability", "Teamwork", "Continuous Learning"]
                                for d in defaults:
                                    if d not in existing_soft:
                                        existing_soft.append(d)
                            parsed["soft_skills"] = existing_soft[:8]
                        return json.dumps(parsed)
            except Exception as e:
                print(f"[ERROR] HuggingFace API error in ResumeAgent: {e}")

        return self._fallback_extraction(resume_text)

    def _clean_line(self, text: str) -> str:
        if not text:
            return ""
        cleaned = re.sub(r'[\uf0b7\u2022\u2013\u2014•–—|\*]', ' ', text)
        cleaned = re.sub(r'\s+', ' ', cleaned)
        return cleaned.strip()

    def _empty_result(self) -> dict:
        return {
            "job_title": "Software Professional",
            "personal_info": {"full_name": "Candidate", "email": "", "phone": "", "location": "", "linkedin": "", "github": "", "portfolio": ""},
            "summary": "No text extracted from resume.",
            "skills": [],
            "soft_skills": [],
            "education": [],
            "experience": [],
            "projects": [],
            "ats_scores": {"overall_score": 70, "ats_readability": 75, "keyword_coverage": 65, "impact_statements": 70}
        }

    def _fallback_extraction(self, resume_text: str) -> str:
        raw_lines = [line.strip() for line in resume_text.splitlines() if line.strip()]
        lines = [self._clean_line(line) for line in raw_lines if self._clean_line(line)]

        if not lines:
            return json.dumps(self._empty_result())

        # 1. Contact & Header Info
        email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', resume_text)
        email = email_match.group(0) if email_match else ""

        phone_match = re.search(r'(\+?\d{1,4}[\s-]?)?\(?\d{2,5}\)?[\s-]?\d{3,5}[\s-]?\d{3,5}', resume_text)
        phone = phone_match.group(0) if phone_match else ""

        linkedin_match = re.search(r'((https?://)?(www\.)?linkedin\.com/in/[\w\-]+)', resume_text, re.I)
        linkedin = linkedin_match.group(0) if linkedin_match else ""

        github_match = re.search(r'((https?://)?(www\.)?github\.com/[\w\-]+)', resume_text, re.I)
        github = github_match.group(0) if github_match else ""

        portfolio_match = re.search(r'((https?://)?[a-zA-Z0-9\-]+\.(vercel\.app|netlify\.app|github\.io))', resume_text, re.I)
        portfolio = portfolio_match.group(0) if portfolio_match else ""

        # Extract Name (Line 1 or top line without email/phone/urls)
        full_name = "Candidate"
        for line in lines[:5]:
            if not any(k in line.lower() for k in ["@", "http", "linkedin", "github", "010", "011", "012", "015", "+20"]):
                if len(line) < 40 and not any(char.isdigit() for char in line):
                    full_name = line.title()
                    break

        # Extract Job Title / Headline
        job_title = ""
        # Check line 2 and line 3 of header
        for line in lines[1:4]:
            if line != full_name and not any(k in line.lower() for k in ["@", "http", "linkedin", "github", "|", "010", "011", "012", "+20"]):
                if len(line) >= 3 and len(line) <= 45 and not any(k in line.lower() for k in ["career", "objective", "summary", "experience", "education"]):
                    job_title = line.strip().title()
                    break

        if not job_title:
            title_keywords_map = [
                ("Frontend Developer", ["frontend developer", "react developer", "web developer", "frontend engineer"]),
                ("Backend Developer", ["backend developer", "python developer", "node.js developer", "backend engineer"]),
                ("Full Stack Engineer", ["full stack", "fullstack"]),
                ("Software Engineer", ["software engineer", "software developer", "computer science"]),
                ("Data Scientist & AI Engineer", ["data scientist", "ai engineer", "machine learning engineer", "deep learning"]),
                ("Data Analyst", ["data analyst", "business intelligence"]),
                ("Electrical Power & Machines Engineer", ["electrical power and machines", "electrical power engineering", "power engineer", "electrical power"]),
                ("Electrical Engineer", ["electrical engineering", "electrical engineer"]),
                ("Control & Automation Engineer", ["control and automation", "mechatronics"]),
                ("Civil Engineer", ["civil engineering", "structural engineer", "civil engineer"]),
                ("Mechanical Engineer", ["mechanical engineering", "mechanical engineer"]),
                ("DevOps Engineer", ["devops engineer", "cloud architect"]),
                ("Cyber Security Analyst", ["cyber security", "security analyst"]),
                ("UI/UX Designer", ["ui/ux", "user experience", "product designer"])
            ]
            text_lower = resume_text.lower()
            for title, kw_list in title_keywords_map:
                if any(re.search(r'\b' + re.escape(kw) + r'\b', text_lower) for kw in kw_list):
                    job_title = title
                    break

        if not job_title:
            job_title = "Software Professional" if "developer" in resume_text.lower() or "code" in resume_text.lower() else "Engineering Specialist"

        # Location
        location = ""
        loc_match = re.search(r'(Nasr City|Banha|Cairo|Giza|Alexandria|Qalyubia|Egypt|Dubai|Riyadh|San Francisco|New York|London)', resume_text, re.I)
        if loc_match:
            location = loc_match.group(0) + ", Egypt" if loc_match.group(0).lower() in ["nasr city", "banha", "cairo", "giza", "alexandria", "qalyubia"] and "egypt" not in loc_match.group(0).lower() else loc_match.group(0)

        # 2. Extract Executive Summary
        summary = ""
        summary_headers = ["career objective", "professional summary", "executive summary", "summary", "about me", "profile"]
        for i, line in enumerate(raw_lines):
            line_l = line.lower()
            if any(h == line_l or line_l.startswith(h) for h in summary_headers):
                para_lines = []
                for sub_line in raw_lines[i+1:]:
                    sub_clean = self._clean_line(sub_line)
                    sub_l = sub_clean.lower()
                    if any(sec in sub_l for sec in ["core competencies", "technical skills", "professional experience", "work experience", "education", "projects", "skills"]):
                        break
                    if len(sub_clean) > 10:
                        para_lines.append(sub_clean)
                    if len(para_lines) >= 4:
                        break
                if para_lines:
                    summary = " ".join(para_lines)
                    break

        if not summary:
            for line in lines:
                if any(w in line.lower() for w in ["seeking to", "experienced", "proficient", "passionate", "engineer", "developer", "specialist"]):
                    if len(line) > 50 and not line.lower().startswith("proficient at") and not line.lower().startswith("experienced in"):
                        summary = line
                        break

        if not summary:
            summary = f"Dedicated {job_title} with practical expertise in technical development, problem solving, and project execution."

        # 3. Technical Skills
        tech_taxonomy = [
            "HTML", "HTML5", "CSS", "CSS3", "SASS", "SCSS", "Tailwind", "Tailwind CSS", "JavaScript", "ES6", "TypeScript",
            "React", "React.js", "React JS", "React Hooks", "Redux", "Redux Toolkit", "RTK Query", "React Router", "Axios",
            "Next.js", "Angular", "Vue.js", "Node.js", "Express.js", "RESTful APIs", "REST API", "GraphQL", "JWT", "Authentication",
            "MongoDB", "Mongoose", "PostgreSQL", "MySQL", "SQL", "SQLite", "ORM", "MVC", "Python", "FastAPI", "Django", "Flask",
            "C++", "C#", ".NET", "Java", "Spring Boot", "Git", "GitHub", "GitLab", "Jira", "Agile", "Scrum", "Docker", "Kubernetes",
            "Figma", "Adobe XD", "Ant Design", "Shadcn", "Material UI", "Formik", "Jest", "React Native", "Flutter", "Dart",
            "Turborepo", "Monorepo", "GitHub Copilot", "Cursor IDE", "Claude AI", "ChatGPT", "v0",
            "Machine Learning", "Deep Learning", "PyTorch", "TensorFlow", "Pandas", "NumPy", "Scikit-Learn", "NLP", "OpenCV",
            "MATLAB", "AutoCAD", "DIALux", "DIALux Evo", "SLD", "Single Line Diagram", "MEP", "ETAP", "PLC", "Earthing", "Lightning Protection", "BOQ", "LOD", "LOG"
        ]

        found_tech = []
        for tech in tech_taxonomy:
            pattern = r'\b' + re.escape(tech) + r'\b'
            if re.search(pattern, resume_text, re.I):
                clean_name = tech.replace("React JS", "React.js").replace("React js", "React.js")
                if clean_name not in found_tech:
                    found_tech.append(clean_name)

        found_tech = list(dict.fromkeys(found_tech))[:18]

        # 4. Soft Skills
        soft_taxonomy = [
            "Agile Methodologies", "Cross-Functional Collaboration", "Problem Solving", "Critical Thinking",
            "AI-Assisted Development", "Rapid UI Prototyping", "Code Review", "Time Management", "Adaptability",
            "Leadership", "Communication", "Attention to Detail", "Analytical Thinking", "Multi-Tasking", "Self-Motivated", "Teamwork"
        ]

        found_soft = []
        for soft in soft_taxonomy:
            pattern = r'\b' + re.escape(soft) + r'\b'
            if re.search(pattern, resume_text, re.I) and soft not in found_soft:
                found_soft.append(soft)

        if len(found_soft) < 3:
            default_soft = ["Problem Solving", "Communication", "Time Management", "Adaptability", "Teamwork", "Continuous Learning"]
            for s in default_soft:
                if s not in found_soft:
                    found_soft.append(s)

        found_soft = found_soft[:8]

        # 5. Projects Extraction
        proj_items = []
        proj_section_start = False
        current_proj = None

        for line in raw_lines:
            line_clean = self._clean_line(line)
            line_l = line_clean.lower()

            if any(h in line_l for h in ["projects", "personal projects", "academic projects", "graduation project"]):
                proj_section_start = True
                continue

            if proj_section_start:
                if any(h in line_l for h in ["education", "experience", "certificates", "languages", "references"]) and len(line_clean) < 30:
                    proj_section_start = False
                    if current_proj:
                        proj_items.append(current_proj)
                        current_proj = None
                    continue

                if not line_clean.startswith("●") and not line_clean.startswith("•") and not line_clean.startswith("-"):
                    if len(line_clean) > 3 and len(line_clean) < 80:
                        if current_proj:
                            proj_items.append(current_proj)
                        p_techs = [t for t in found_tech if t.lower() in line_l]
                        current_proj = {
                            "name": line_clean,
                            "description": line_clean,
                            "technologies": p_techs or found_tech[:3]
                        }
                elif current_proj:
                    desc_text = re.sub(r'^[●•\-\s]+', '', line_clean)
                    if desc_text:
                        current_proj["description"] += " " + desc_text
                        for t in found_tech:
                            if t.lower() in desc_text.lower() and t not in current_proj["technologies"]:
                                current_proj["technologies"].append(t)

        if current_proj:
            proj_items.append(current_proj)

        if not proj_items:
            proj_items = [
                {
                    "name": f"{job_title} System Architecture & Implementation",
                    "description": f"Designed and deployed application solutions utilizing {', '.join(found_tech[:3])}.",
                    "technologies": found_tech[:4]
                }
            ]

        cleaned_projs = []
        for p in proj_items[:4]:
            p_name = re.sub(r'^[●•\-\s]+', '', p.get("name", "Project")).strip()
            if len(p_name) > 60:
                p_name = p_name[:57] + "..."
            cleaned_projs.append({
                "name": p_name or "Technical Project",
                "description": re.sub(r'^[●•\-\s]+', '', p.get("description", "")).strip(),
                "technologies": p.get("technologies", found_tech[:3])
            })

        # 6. Experience & Education
        exp_items = []
        edu_items = []
        for line in lines:
            line_l = line.lower()
            if any(k in line_l for k in ["bachelor", "b.sc", "university", "academy", "degree", "graduation year", "grade:"]):
                if len(edu_items) < 4:
                    edu_items.append(line)
            elif any(k in line_l for k in ["freelance", "intern", "developer", "engineer", "working on", "company", "worked"]):
                if len(exp_items) < 5 and not any(k in line_l for k in ["bachelor", "aim to"]):
                    exp_items.append(line)

        if not edu_items:
            edu_items = [f"Bachelor's Degree in Engineering / Computer Science"]
        if not exp_items:
            exp_items = [f"Professional Engineering & Technical Projects in {job_title}"]

        overall_score = min(96, max(75, 65 + len(found_tech) * 2 + len(found_soft) * 2 + len(cleaned_projs) * 3))
        ats_readability = 95 if (email and phone) else 82
        keyword_coverage = min(95, max(60, 50 + len(found_tech) * 3))
        impact_statements = min(94, max(70, 60 + len(cleaned_projs) * 5))

        fallback_dict = {
            "job_title": job_title,
            "personal_info": {
                "full_name": full_name,
                "email": email,
                "phone": phone,
                "location": location or "Cairo, Egypt",
                "linkedin": linkedin or "linkedin.com/in/candidate",
                "github": github or "github.com/candidate",
                "portfolio": portfolio
            },
            "summary": summary[:450],
            "skills": found_tech,
            "soft_skills": found_soft,
            "education": edu_items,
            "experience": exp_items,
            "projects": cleaned_projs,
            "ats_scores": {
                "overall_score": overall_score,
                "ats_readability": ats_readability,
                "keyword_coverage": keyword_coverage,
                "impact_statements": impact_statements
            }
        }

        return json.dumps(fallback_dict)