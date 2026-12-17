from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import StreamingResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.security import client_ip, is_admin_request, rate_limiter
from app.db.session import get_db
from app.models.portfolio import ChatFeedback, ChatMessage
from app.schemas.portfolio import (
    ChatFeedbackCreate,
    ChatRequest,
    SemanticSearchRequest,
)
from app.services.ai_assistant import stream_ask_pranjal
from app.services.rag import retrieve_chunks

router = APIRouter(tags=["AI assistant"])


@router.post("/ai/chat")
async def ai_chat_stream(
    payload: ChatRequest,
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> StreamingResponse:
    settings = get_settings()
    ip = client_ip(request)
    admin_user = is_admin_request(request, settings)

    per_min = settings.AI_RATE_LIMIT_PER_MINUTE if admin_user else settings.AI_GUEST_RATE_LIMIT_PER_MINUTE
    per_day = settings.AI_RATE_LIMIT_PER_DAY if admin_user else settings.AI_GUEST_RATE_LIMIT_PER_DAY
    max_tokens = settings.AI_MAX_OUTPUT_TOKENS if admin_user else settings.AI_GUEST_MAX_OUTPUT_TOKENS
    user_message = payload.message if admin_user else payload.message[: settings.AI_GUEST_MAX_INPUT_CHARS]

    rate_limiter.check(
        f"ai_chat:{'admin' if admin_user else 'guest'}:{ip}",
        limit=per_min,
        window_seconds=60,
    )
    rate_limiter.check(
        f"ai_chat_daily:{'admin' if admin_user else 'guest'}:{ip}",
        limit=per_day,
        window_seconds=86400,
    )
    generator = stream_ask_pranjal(
        provider=request.app.state.chat_provider,
        db=db,
        message=user_message,
        conversation_id=payload.conversation_id,
        category_filter=payload.category_filter,
        max_tokens=max_tokens,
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
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict[str, Any]:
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
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict[str, str]:
    db.add(ChatFeedback(**payload.model_dump()))
    await db.commit()
    return {"status": "thank_you"}


@router.post("/ai/search")
async def semantic_search(
    payload: SemanticSearchRequest,
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict[str, Any]:
    rate_limiter.check(f"ai_search:{client_ip(request)}", limit=30, window_seconds=60)
    results = await retrieve_chunks(
        db=db,
        query=payload.query,
        source_type=payload.source_type,
        top_k=payload.top_k,
    )
    return {"query": payload.query, "results": results}
