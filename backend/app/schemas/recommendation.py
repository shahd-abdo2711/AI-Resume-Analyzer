from pydantic import BaseModel
from datetime import datetime

class RecommendationBase(BaseModel):
    match_score: float
    recommendation_text: str

class RecommendationCreate(RecommendationBase):
    resume_id: int
    job_id: int

class RecommendationResponse(RecommendationBase):
    id: int
    resume_id: int
    job_id: int
    created_at: datetime

    class Config:
        from_attributes = True