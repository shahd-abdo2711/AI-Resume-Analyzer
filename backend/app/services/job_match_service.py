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

        # -----------------------------
        # Get Resume
        # -----------------------------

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

        if not resume.extracted_text or not resume.extracted_text.strip():
            raise HTTPException(
                status_code=400,
                detail="Resume has no extracted text."
            )

        # -----------------------------
        # Get Job
        # -----------------------------

        job = self.job_repository.get_by_id(
            db,
            job_id
        )

        if not job:
            raise HTTPException(
                status_code=404,
                detail="Job not found"
            )

        # -----------------------------
        # AI Matching
        # -----------------------------

        ai_response = self.job_match_agent.match(
            resume.extracted_text,
            job.description
        )

        print("=" * 50)
        print("JOB MATCH")
        print("=" * 50)
        print(ai_response)
        print("=" * 50)

        result = self._parse_ai_response(ai_response)

        # -----------------------------
        # Resume Skills
        # -----------------------------

        resume_skills = []

        if resume.analysis and resume.analysis.skills:

            try:
                resume_skills = json.loads(
                    resume.analysis.skills
                )

            except json.JSONDecodeError:
                resume_skills = []

        # -----------------------------
        # Job Skills
        # -----------------------------

        job_skills = [
            skill.strip()
            for skill in job.required_skills.split(",")
            if skill.strip()
        ]

        # -----------------------------
        # Calculate Skill Score
        # -----------------------------

        calc_score = calculate_match_score(
            resume_skills,
            job_skills
        )

        # -----------------------------
        # AI Score
        # -----------------------------

        ai_score = result.get("match_score")

        if isinstance(ai_score, (int, float)):
            score = int(ai_score)
        else:
            score = calc_score

        score = max(0, min(100, score))

        # -----------------------------
        # Save Match
        # -----------------------------

        job_match = JobMatch(
            resume_id=resume.id,
            job_id=job.id,
            match_score=score,
            missing_skills=json.dumps(
                result.get("missing_skills", [])
            ),
            strengths=json.dumps(
                result.get("strengths", [])
            ),
            recommendations=json.dumps(
                result.get("recommendations", [])
            )
        )

        return self.job_match_repository.create(
            db,
            job_match
        )

    def get_recommendations(
        self,
        db: Session,
        current_user: User,
        limit: int = 10
    ):

        # -----------------------------
        # Get latest resume
        # -----------------------------

        resume = self.resume_repository.get_latest_by_user(
            db,
            current_user.id
        )

        if not resume:
            raise HTTPException(
                status_code=404,
                detail="No resume uploaded yet."
            )

        if not resume.extracted_text or not resume.extracted_text.strip():
            raise HTTPException(
                status_code=400,
                detail="Resume has no extracted text."
            )

        # -----------------------------
        # Get all jobs
        # -----------------------------

        jobs = self.job_repository.get_all(db)

        if not jobs:
            return []

        recommendations = []

        # -----------------------------
        # Match resume against jobs
        # -----------------------------

        for job in jobs:

            try:

                ai_response = self.job_match_agent.match(
                    resume.extracted_text,
                    job.description
                )

                result = self._parse_ai_response(
                    ai_response
                )

                score = result.get("match_score", 0)

                if not isinstance(score, (int, float)):
                    score = 0

                score = max(0, min(100, int(score)))

                recommendations.append({
                    "id": job.id,
                    "title": job.title,
                    "company": job.company,
                    "location": job.location,
                    "description": job.description,
                    "required_skills": job.required_skills,
                    "experience_level": job.experience_level,
                    "match_score": score,
                    "missing_skills": result.get(
                        "missing_skills",
                        []
                    ),
                    "strengths": result.get(
                        "strengths",
                        []
                    ),
                    "recommendations": result.get(
                        "recommendations",
                        []
                    )
                })

            except Exception as e:

                print(
                    f"Failed to match job {job.id}: {e}"
                )

                continue

        # -----------------------------
        # Sort highest score first
        # -----------------------------

        recommendations.sort(
            key=lambda x: x["match_score"],
            reverse=True
        )

        # -----------------------------
        # Apply limit
        # -----------------------------

        return recommendations[:limit]

    @staticmethod
    def _parse_ai_response(ai_response: str):

        if not ai_response:
            raise HTTPException(
                status_code=500,
                detail="AI returned an empty response."
            )

        response = ai_response.strip()

        # Remove markdown if model adds it anyway
        response = response.replace(
            "```json",
            ""
        ).replace(
            "```",
            ""
        ).strip()

        start = response.find("{")
        end = response.rfind("}")

        if start == -1 or end == -1:
            raise HTTPException(
                status_code=500,
                detail="AI did not return valid JSON."
            )

        json_text = response[start:end + 1]

        try:
            return json.loads(json_text)

        except json.JSONDecodeError as e:

            print("Invalid AI JSON:")
            print(json_text)
            print(e)

            raise HTTPException(
                status_code=500,
                detail="AI returned invalid JSON."
            )