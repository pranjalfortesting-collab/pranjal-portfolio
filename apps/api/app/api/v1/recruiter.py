from typing import Annotated

from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import client_ip, rate_limiter
from app.db.session import get_db
from app.schemas.portfolio import RecruiterMatchRequest, RecruiterMatchResponse
from app.services.recruiter import match_job_description

router = APIRouter(tags=["Recruiter"])


@router.post("/recruiter/match", response_model=RecruiterMatchResponse)
async def recruiter_match(
    payload: RecruiterMatchRequest,
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> RecruiterMatchResponse:
    rate_limiter.check(f"recruiter:{client_ip(request)}", limit=15, window_seconds=60)
    result = await match_job_description(
        db=db,
        job_description=payload.job_description,
        role_title=payload.role_title,
    )
    return RecruiterMatchResponse(**result)
