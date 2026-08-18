from pydantic import BaseModel
from typing import Optional
class ResumeBase(BaseModel):
    file_name: str
    file_path: str
    extracted_text: Optional[str] = None
class ResumeCreate(ResumeBase):
    pass
class ResumeResponse(ResumeBase):
    id: int
    user_id: Optional[int] = None
    class Config:
        from_attributes = True