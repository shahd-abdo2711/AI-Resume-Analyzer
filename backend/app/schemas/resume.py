from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class ResumeBase(BaseModel):
    file_path: Optional[str] = None
    extracted_text: Optional[str] = None
    analysis_result: Optional[str] = None

class ResumeCreate(BaseModel):
    user_id: int

class ResumeResponse(ResumeBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True