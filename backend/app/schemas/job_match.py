from pydantic import BaseModel
from typing import Optional
class JobMatchBase(BaseModel):
    match_score: Optional[int] = None
    missing_skills: Optional[str] = None
    strengths: Optional[str] = None
    recommendations: Optional[str] = None
class JobMatchCreate(JobMatchBase):
    resume_id: int
    job_id: int
class JobMatchResponse(JobMatchBase):
    id: int
    resume_id: int
    job_id: int
    class Config:
        from_attributes = True