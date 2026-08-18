from sqlalchemy import Column, Integer, Float, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database.database import Base

class JobMatch(Base):
    __tablename__ = "job_matches"

    id = Column(Integer, primary_key=True, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"))
    job_id = Column(Integer, ForeignKey("jobs.id"))
    match_score = Column(Float)
    match_report = Column(Text) # بديل recommendation_text
    created_at = Column(DateTime, default=func.now())

    resume = relationship("Resume", back_populates="job_matches")
    job = relationship("Job", back_populates="job_matches")