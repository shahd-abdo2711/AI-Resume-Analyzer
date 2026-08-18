from sqlalchemy import Column, ForeignKey, Integer, Text
from sqlalchemy.orm import relationship
from app.database.database import Base
class JobMatch(Base):
    __tablename__ = "job_matches"
    id = Column(Integer, primary_key=True, index=True)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False)
    match_score = Column(Integer, nullable=True)
    missing_skills = Column(Text, nullable=True)
    strengths = Column(Text, nullable=True)
    recommendations = Column(Text, nullable=True)
    
    resume = relationship("Resume", back_populates="matches")
    job = relationship("Job", back_populates="matches")