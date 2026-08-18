from pydantic import BaseModel
from typing import Optional
class ResumeAnalysisBase(BaseModel):
    summary: Optional[str] = None
    skills: Optional[str] = None
    education: Optional[str] = None
    experience: Optional[str] = None
class ResumeAnalysisCreate(ResumeAnalysisBase):
    resume_id: int
class ResumeAnalysisResponse(ResumeAnalysisBase):
    id: int
    resume_id: int
    class Config:
        from_attributes = True