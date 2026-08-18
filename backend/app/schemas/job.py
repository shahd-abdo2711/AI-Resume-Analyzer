from pydantic import BaseModel
from typing import Optional
class JobBase(BaseModel):
    title: str
    company: str
    location: str
    description: str
    required_skills: Optional[str] = None
    experience_level: str
class JobCreate(JobBase):
    pass
class JobResponse(JobBase):
    id: int
    class Config:
        from_attributes = True