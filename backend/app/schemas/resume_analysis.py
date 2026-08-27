from typing import Optional
from pydantic import BaseModel

class ResumeAnalysisResponse(BaseModel):
    summary: str
    skills: str
    education: str
    experience: str
    projects: Optional[str] = "[]"

    model_config = {
        "from_attributes": True
    }

