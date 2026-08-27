from fastapi import APIRouter, Depends, HTTPException

from sqlalchemy.orm import Session

from app.database.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.job_match import (
    JobMatchCreate,
    JobMatchResponse
)
from app.schemas.job import JobRecommendation
from app.services.job_match_service import JobMatchService


router = APIRouter(
    prefix="/matching",
    tags=["Job Matching"]
)

job_match_service = JobMatchService()


@router.post(
    "/",
    response_model=JobMatchResponse
)
def match_resume(
    request: JobMatchCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return job_match_service.match(
        db=db,
        resume_id=request.resume_id,
        job_id=request.job_id,
        current_user=current_user
    )


@router.get(
    "/recommendations",
    response_model=list[JobRecommendation]
)
def get_recommendations(
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if limit < 1 or limit > 100:
        raise HTTPException(
            status_code=400,
            detail="Limit must be between 1 and 100."
        )

    return job_match_service.get_recommendations(
        db=db,
        current_user=current_user,
        limit=limit
    )