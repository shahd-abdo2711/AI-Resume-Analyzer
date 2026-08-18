from pydantic import BaseModel
from datetime import datetime

class JobMatchBase(BaseModel):
    resume_id: int
    job_id: int
    match_score: float
    match_report: str

class JobMatchCreate(JobMatchBase):
    pass

class JobMatchResponse(JobMatchBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True  