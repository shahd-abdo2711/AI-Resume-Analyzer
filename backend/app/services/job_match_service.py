import json

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.agents.job_match_agent import JobMatchAgent
from app.models.job_match import JobMatch
from app.models.user import User
from app.repositories.job_match_repository import JobMatchRepository
from app.repositories.job_repository import JobRepository
from app.repositories.resume_repository import ResumeRepository
from app.utils.matching import calculate_match_score


from app.rag.main_pipeline import run_rag


class JobMatchService:

    def __init__(self):
        self.resume_repository = ResumeRepository()
        self.job_repository = JobRepository()
        self.job_match_repository = JobMatchRepository()
        self.job_match_agent = JobMatchAgent()

    def match(
        self,
        db: Session,
        resume_id: int,
        job_id: int,
        current_user: User
    ):

        # Get Resume
        resume = self.resume_repository.get_by_id(
            db,
            resume_id
        )

        if not resume:
            raise HTTPException(
                status_code=404,
                detail="Resume not found"
            )

        if resume.user_id != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="You are not allowed to access this resume."
            )

        # Get Job
        job = self.job_repository.get_by_id(
            db,
            job_id
        )

        if not job:
            raise HTTPException(
                status_code=404,
                detail="Job not found"
            )

        # AI Matching 
        ai_response = self.job_match_agent.match(
            resume.extracted_text,
            job.description
        )

        print("=" * 50)
        print("JOB MATCH")
        print("=" * 50)
        print(ai_response)
        print("=" * 50)

        # Extract JSON only
        start = ai_response.find("{")
        end = ai_response.rfind("}") + 1

        json_text = ai_response[start:end]

        result = json.loads(json_text)

        # Resume Skills
        resume_skills = []

        if resume.analysis:
            resume_skills = json.loads(
                resume.analysis.skills
            )

        # Job Skills
        job_skills = [
            skill.strip()
            for skill in job.required_skills.split(",")
        ]

        # Calculate Match Score
        calc_score = calculate_match_score(
            resume_skills,
            job_skills
        )

        strengths = result.get("strengths", [])
        missing = result.get("missing_skills", [])
        total_ai_skills = len(strengths) + len(missing)
        ai_ratio_score = int((len(strengths) / total_ai_skills) * 100) if total_ai_skills > 0 else 0

        ai_score = result.get("match_score")
        if isinstance(ai_score, (int, float)) and ai_score > 0:
            score = int(ai_score)
        else:
            score = max(ai_ratio_score, calc_score)

        
        recommendations = result.get("recommendations", [])
        if not isinstance(recommendations, list):
            recommendations = [recommendations]

        
        if missing:
            
            missing_skills_str = ", ".join(missing)
            
            
            rag_query = f"I am missing skills in {missing_skills_str}, what should I do? What are the recommended resources or roadmap?"
            
            print(f"⏳ Running RAG Pipeline for missing skills: {missing_skills_str}...")
            
           
            rag_result = run_rag(rag_query) 
            rag_answer = rag_result.get("answer", "")

        
            if rag_answer and "Error" not in rag_answer and "Sorry" not in rag_answer:
                recommendations.append(f"AI Career Advisor (RAG): {rag_answer}")
                
        
        # Save Match 
        job_match = JobMatch(
            resume_id=resume.id,
            job_id=job.id,
            match_score=score,
            missing_skills=json.dumps(missing),
            strengths=json.dumps(strengths),
            
            recommendations=json.dumps(recommendations) 
        )

        return self.job_match_repository.create(
            db,
            job_match
        )