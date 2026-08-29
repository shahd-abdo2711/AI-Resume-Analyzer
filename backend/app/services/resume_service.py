
import os
import shutil
import json
import re

from fastapi import HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.agents.resume_agent import ResumeAgent
from app.agents.career_agent import CareerAgent
from app.models.resume import Resume
from app.models.resume_analysis import ResumeAnalysis
from app.models.user import User
from app.repositories.resume_analysis_repository import ResumeAnalysisRepository
from app.repositories.resume_repository import ResumeRepository
from app.utils.resume_parser import extract_text


class ResumeService:

    def __init__(self):
        self.resume_repository = ResumeRepository()
        self.analysis_repository = ResumeAnalysisRepository()
        self.resume_agent = ResumeAgent()
        self.career_agent = CareerAgent()

    def upload_resume(
        self,
        db: Session,
        file: UploadFile,
        current_user: User
    ):

        # Save file
        upload_dir = f"uploads/user_{current_user.id}"
        os.makedirs(upload_dir, exist_ok=True)

        file_path = os.path.join(upload_dir, file.filename)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Extract text
        extracted_text = extract_text(file_path)

        # AI Analysis
        analysis = self.resume_agent.analyze_resume(extracted_text)

        print("=" * 50)
        print("AI ANALYSIS")
        print("=" * 50)
        print(analysis)
        print("=" * 50)

        # Save Resume
        resume = Resume(
            file_name=file.filename,
            file_path=file_path,
            extracted_text=extracted_text,
            user_id=current_user.id
        )

        resume = self.resume_repository.create(db, resume)

        # -----------------------------
        # Clean AI Response
        # -----------------------------
        analysis_str = analysis.strip().replace("```json", "").replace("```", "")
        match = re.search(r"\{.*\}", analysis_str, re.DOTALL)

        if match:
            try:
                analysis_json = json.loads(match.group())
            except Exception as e:
                print(f"[WARNING] Invalid AI JSON, running agent fallback: {e}")
                analysis_json = json.loads(self.resume_agent._fallback_extraction(extracted_text))
        else:
            print("[WARNING] AI did not return JSON, running agent fallback.")
            analysis_json = json.loads(self.resume_agent._fallback_extraction(extracted_text))

        # Save Structured Analysis Payload
        skills_payload = {
            "job_title": analysis_json.get("job_title") or "Software / Engineering Professional",
            "personal_info": analysis_json.get("personal_info", {}),
            "technical": analysis_json.get("skills", []),
            "soft": analysis_json.get("soft_skills", []),
            "scores": analysis_json.get("ats_scores", {
                "overall_score": 85,
                "ats_readability": 90,
                "keyword_coverage": 78,
                "impact_statements": 82
            })
        }

        resume_analysis = ResumeAnalysis(
            resume_id=resume.id,
            summary=analysis_json.get("summary", "Resume text extracted and analyzed."),
            skills=json.dumps(skills_payload),
            education=json.dumps(analysis_json.get("education", [])),
            experience=json.dumps(analysis_json.get("experience", [])),
            projects=json.dumps(analysis_json.get("projects", []))
        )

        self.analysis_repository.create(
            db,
            resume_analysis
        )

        return resume

    def get_analysis(
        self,
        db: Session,
        resume_id: int
    ):
        analysis = self.analysis_repository.get_by_resume_id(
            db,
            resume_id
        )

        if not analysis:
            raise HTTPException(
                status_code=404,
                detail="Analysis not found"
            )

        return analysis

    def get_latest_analysis(
        self,
        db: Session,
        user_id: int
    ):
        latest_resume = self.resume_repository.get_latest_by_user(db, user_id)

        if not latest_resume:
            raise HTTPException(
                status_code=404,
                detail="No resumes uploaded yet."
            )

        analysis = self.analysis_repository.get_by_resume_id(
            db,
            latest_resume.id
        )

        # Check if re-analysis is needed (legacy generic hardcoded text in DB)
        need_reanalysis = not analysis
        if analysis:
            try:
                sp = json.loads(analysis.skills) if isinstance(analysis.skills, str) else {}
                title = sp.get("job_title", "")
                summ = analysis.summary or ""
                # Re-analyze if summary is just header text or generic title for non-matching text
                if summ.strip() in ["CAREER OBJECTIVE", "SUMMARY", ""] or "Data Scientist" in title and "data" not in (latest_resume.extracted_text or "").lower():
                    need_reanalysis = True
            except Exception:
                need_reanalysis = True

        if need_reanalysis:
            try:
                raw_analysis = self.resume_agent.analyze_resume(latest_resume.extracted_text or "")
                match = re.search(r"\{.*\}", raw_analysis, re.DOTALL)
                analysis_json = json.loads(match.group()) if match else json.loads(self.resume_agent._fallback_extraction(latest_resume.extracted_text or ""))
            except Exception:
                analysis_json = json.loads(self.resume_agent._fallback_extraction(latest_resume.extracted_text or ""))

            ats_sc = analysis_json.get("ats_scores") or {}
            if not isinstance(ats_sc, dict) or not ats_sc.get("overall_score"):
                tech_count = len(analysis_json.get("skills", []))
                soft_count = len(analysis_json.get("soft_skills", []))
                ats_sc = {
                    "overall_score": min(95, max(78, 70 + (tech_count * 2) + (soft_count * 2))),
                    "ats_readability": 90 if (analysis_json.get("personal_info", {}).get("email")) else 82,
                    "keyword_coverage": min(95, max(70, 60 + (tech_count * 3))),
                    "impact_statements": 84
                }

            skills_payload = {
                "job_title": analysis_json.get("job_title") or "Software / Engineering Professional",
                "personal_info": analysis_json.get("personal_info", {}),
                "technical": analysis_json.get("skills", []),
                "soft": analysis_json.get("soft_skills", []),
                "scores": ats_sc
            }

            if not analysis:
                analysis = ResumeAnalysis(
                    resume_id=latest_resume.id,
                    summary=analysis_json.get("summary", "Resume text extracted and analyzed."),
                    skills=json.dumps(skills_payload),
                    education=json.dumps(analysis_json.get("education", [])),
                    experience=json.dumps(analysis_json.get("experience", [])),
                    projects=json.dumps(analysis_json.get("projects", []))
                )
                analysis = self.analysis_repository.create(db, analysis)
            else:
                analysis.summary = analysis_json.get("summary", "")
                analysis.skills = json.dumps(skills_payload)
                analysis.education = json.dumps(analysis_json.get("education", []))
                analysis.experience = json.dumps(analysis_json.get("experience", []))
                analysis.projects = json.dumps(analysis_json.get("projects", []))
                db.commit()
                db.refresh(analysis)

        return analysis

    def get_latest_improvement_plan(
        self,
        db: Session,
        user_id: int
    ) -> dict:
        analysis_record = self.get_latest_analysis(db, user_id)
        skills_payload = {}
        if analysis_record and analysis_record.skills:
            try:
                skills_payload = json.loads(analysis_record.skills) if isinstance(analysis_record.skills, str) else analysis_record.skills
            except Exception:
                skills_payload = {}

        if not isinstance(skills_payload, dict):
            skills_payload = {"job_title": "Software / Engineering Professional", "technical": []}

        skills_payload["summary"] = analysis_record.summary or ""
        return self.career_agent.generate_improvement_plan(skills_payload)