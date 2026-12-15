from typing import Any, Dict

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.security import client_ip, rate_limiter
from app.db.session import get_db
from app.models.portfolio import ChatFeedback, ChatMessage
from app.schemas.portfolio import (
    ChatFeedbackCreate,
    ChatRequest,
    RecruiterMatchRequest,
    RecruiterMatchResponse,
    SemanticSearchRequest,
)
from app.services.ai_assistant import match_job_description, stream_ask_pranjal
from app.services.rag import retrieve_chunks

router = APIRouter(tags=["AI & Recruiter Workspace"])


@router.post("/ai/chat")
async def ai_chat_stream(
    payload: ChatRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> StreamingResponse:
    settings = get_settings()
    rate_limiter.check(
        f"ai_chat:{client_ip(request)}",
        limit=settings.AI_RATE_LIMIT_PER_MINUTE,
        window_seconds=60,
    )
    generator = stream_ask_pranjal(
        db=db,
        message=payload.message,
        conversation_id=payload.conversation_id,
        category_filter=payload.category_filter,
    )
    return StreamingResponse(
        generator,
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/ai/conversations/{conversation_id}")
async def get_conversation(
    conversation_id: str,
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    stmt = (
        select(ChatMessage)
        .where(ChatMessage.conversation_id == conversation_id)
        .order_by(ChatMessage.id)
    )
    msgs = (await db.execute(stmt)).scalars().all()
    if not msgs:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {
        "conversation_id": conversation_id,
        "messages": [
            {
                "id": m.id,
                "role": m.role,
                "content": m.content,
                "sources": m.sources_json,
                "created_at": m.created_at,
            }
            for m in msgs
        ],
    }


@router.post("/ai/feedback", status_code=status.HTTP_201_CREATED)
async def submit_feedback(
    payload: ChatFeedbackCreate,
    db: AsyncSession = Depends(get_db),
) -> Dict[str, str]:
    db.add(ChatFeedback(**payload.model_dump()))
    await db.commit()
    return {"status": "thank_you"}


@router.post("/ai/search")
async def semantic_search(
    payload: SemanticSearchRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    rate_limiter.check(f"ai_search:{client_ip(request)}", limit=30, window_seconds=60)
    results = await retrieve_chunks(
        db=db,
        query=payload.query,
        source_type=payload.source_type,
        top_k=payload.top_k,
    )
    return {"query": payload.query, "results": results}


@router.post("/recruiter/match", response_model=RecruiterMatchResponse)
async def recruiter_match(
    payload: RecruiterMatchRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> RecruiterMatchResponse:
    rate_limiter.check(f"recruiter:{client_ip(request)}", limit=15, window_seconds=60)
    result = await match_job_description(
        db=db,
        job_description=payload.job_description,
        role_title=payload.role_title,
    )
    return RecruiterMatchResponse(**result)
