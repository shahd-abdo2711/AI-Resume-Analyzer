from pydantic import BaseModel
from datetime import datetime

class ResumeAnalysisBase(BaseModel):
    resume_id: int
    analysis_result: str

class ResumeAnalysisCreate(ResumeAnalysisBase):
    pass

class ResumeAnalysisResponse(ResumeAnalysisBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True