from fastapi import FastAPI
from app.models.job import Job
from app.database.database import Base, engine
from app.models.user import User
from app.routers.auth import router as auth_router
from app.routers.jobs import router as jobs_router
from app.routers.resume import router as resume_router
from app.models.resume import Resume
from app.models.resume_analysis import ResumeAnalysis
from app.routers.job_match_router import router as job_match_router
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import text

Base.metadata.create_all(bind=engine)

# Automatic migration check for SQLite tables
try:
    with engine.connect() as conn:
        conn.execute(text("ALTER TABLE resume_analysis ADD COLUMN projects TEXT;"))
        conn.commit()
except Exception:
    pass

app = FastAPI(
    title="AI Resume Analyzer",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "*"
    ],
    allow_origin_regex=".*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(jobs_router)
app.include_router(resume_router)
app.include_router(job_match_router)
@app.get("/")
def home():
    return {
        "message": "Welcome to AI Resume Analyzer API"
    }