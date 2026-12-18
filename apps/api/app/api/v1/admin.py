import time
from collections import Counter
from datetime import UTC, datetime
from typing import Any, Dict, List

import httpx
from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.security import (
    client_ip,
    create_access_token,
    rate_limiter,
    require_admin,
    verify_password,
)
from app.db.session import get_db
from app.models.portfolio import (
    AIUsageLog,
    AnalyticsEvent,
    AuditLog,
    BlogPost,
    ContactInquiry,
    Experience,
    FeatureFlag,
    KnowledgeDocument,
    Profile,
    Project,
    ResumeDocument,
    Skill,
)
from app.schemas.portfolio import (
    AdminLoginRequest,
    BlogPostCreate,
    BlogPostOut,
    ContactOut,
    ExperienceCreate,
    ExperienceOut,
    FeatureFlagOut,
    FeatureFlagUpdate,
    ProfileOut,
    ProfileUpdate,
    ProjectCreate,
    ProjectOut,
    SkillCreate,
    SkillOut,
    TokenResponse,
)
from app.services.rag import rebuild_knowledge_index

router = APIRouter(prefix="/admin", tags=["Admin"])


async def _audit(
    db: AsyncSession,
    actor: str,
    action: str,
    resource_type: str,
    resource_id: str,
    ip: str,
    details: str = "",
) -> None:
    db.add(
        AuditLog(
            actor=actor,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            details=details,
            ip_address=ip,
        )
    )


@router.post("/login", response_model=TokenResponse)
async def admin_login(payload: AdminLoginRequest, request: Request) -> TokenResponse:
    rate_limiter.check(f"admin_login:{client_ip(request)}", limit=10, window_seconds=60)
    settings = get_settings()
    if payload.email.lower() != settings.ADMIN_EMAIL.lower() or not verify_password(
        payload.password, settings.ADMIN_PASSWORD
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid administrator credentials.",
        )
    token = create_access_token(subject=payload.email, role="admin", settings=settings)
    return TokenResponse(
        access_token=token,
        expires_in_minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES,
    )


@router.put("/profile", response_model=ProfileOut)
async def update_profile(
    payload: ProfileUpdate,
    request: Request,
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> ProfileOut:
    profile = await db.get(Profile, 1)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    for key, val in payload.model_dump(exclude_none=True).items():
        setattr(profile, key, val)
    await _audit(db, admin["sub"], "update_profile", "profile", "1", client_ip(request))
    await db.commit()
    await db.refresh(profile)
    return ProfileOut.model_validate(profile)


@router.get("/projects", response_model=List[ProjectOut])
async def admin_list_projects(
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> List[ProjectOut]:
    rows = (await db.execute(select(Project).order_by(Project.sort_order))).scalars().all()
    return [ProjectOut.model_validate(r) for r in rows]


@router.post("/projects", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
async def admin_create_project(
    payload: ProjectCreate,
    request: Request,
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> ProjectOut:
    proj = Project(**payload.model_dump())
    db.add(proj)
    await _audit(db, admin["sub"], "create_project", "project", payload.slug, client_ip(request))
    await db.commit()
    await db.refresh(proj)
    return ProjectOut.model_validate(proj)


@router.put("/projects/{project_id}", response_model=ProjectOut)
async def admin_update_project(
    project_id: int,
    payload: ProjectCreate,
    request: Request,
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> ProjectOut:
    proj = await db.get(Project, project_id)
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
    for key, val in payload.model_dump().items():
        setattr(proj, key, val)
    await _audit(db, admin["sub"], "update_project", "project", str(project_id), client_ip(request))
    await db.commit()
    await db.refresh(proj)
    return ProjectOut.model_validate(proj)


@router.post("/skills", response_model=SkillOut, status_code=status.HTTP_201_CREATED)
async def admin_create_skill(
    payload: SkillCreate,
    request: Request,
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> SkillOut:
    skill = Skill(**payload.model_dump())
    db.add(skill)
    await _audit(db, admin["sub"], "create_skill", "skill", payload.name, client_ip(request))
    await db.commit()
    await db.refresh(skill)
    return SkillOut.model_validate(skill)


@router.delete("/skills/{skill_id}", status_code=status.HTTP_204_NO_CONTENT)
async def admin_delete_skill(
    skill_id: int,
    request: Request,
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> None:
    skill = await db.get(Skill, skill_id)
    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found")
    await db.delete(skill)
    await _audit(db, admin["sub"], "delete_skill", "skill", str(skill_id), client_ip(request))
    await db.commit()


@router.post("/experience", response_model=ExperienceOut, status_code=status.HTTP_201_CREATED)
async def admin_create_experience(
    payload: ExperienceCreate,
    request: Request,
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> ExperienceOut:
    exp = Experience(**payload.model_dump())
    db.add(exp)
    await _audit(db, admin["sub"], "create_experience", "experience", payload.role, client_ip(request))
    await db.commit()
    await db.refresh(exp)
    return ExperienceOut.model_validate(exp)


@router.post("/blog", response_model=BlogPostOut, status_code=status.HTTP_201_CREATED)
async def admin_create_blog(
    payload: BlogPostCreate,
    request: Request,
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> BlogPostOut:
    post = BlogPost(**payload.model_dump())
    db.add(post)
    await _audit(db, admin["sub"], "publish_blog", "blog", payload.slug, client_ip(request))
    await db.commit()
    await db.refresh(post)
    return BlogPostOut.model_validate(post)


@router.post("/resume")
async def admin_upload_resume(
    request: Request,
    file: UploadFile = File(...),
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    allowed_exts = (".txt", ".md")
    filename = file.filename or "resume.txt"
    if not filename.lower().endswith(allowed_exts):
        raise HTTPException(
            status_code=400,
            detail="Only .txt and .md resume uploads are accepted for direct indexing.",
        )
    raw = await file.read()
    if len(raw) > 512 * 1024:
        raise HTTPException(status_code=400, detail="Resume file exceeds 512 KB limit.")
    content_text = raw.decode("utf-8", errors="replace")

    existing = (await db.execute(select(ResumeDocument))).scalars().all()
    for doc in existing:
        doc.is_active = False

    new_doc = ResumeDocument(
        title="Pranjal Shrivastava — Resume",
        filename=filename,
        content_text=content_text,
        is_active=True,
    )
    db.add(new_doc)
    await _audit(db, admin["sub"], "upload_resume", "resume", filename, client_ip(request))
    await db.commit()
    chunks_count = await rebuild_knowledge_index(db)
    return {"status": "uploaded", "filename": filename, "indexed_chunks": chunks_count}


@router.post("/rag/rebuild")
async def admin_rebuild_rag(
    request: Request,
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    count = await rebuild_knowledge_index(db)
    await _audit(db, admin["sub"], "rebuild_embeddings", "rag", str(count), client_ip(request))
    await db.commit()
    return {"status": "rebuilt", "chunk_count": count}


@router.get("/rag/documents")
async def admin_list_rag_documents(
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> List[Dict[str, Any]]:
    rows = (
        await db.execute(select(KnowledgeDocument).order_by(KnowledgeDocument.id.desc()))
    ).scalars().all()
    return [
        {
            "id": r.id,
            "title": r.title,
            "category": r.category,
            "content_text": r.content_text,
            "created_at": r.created_at,
        }
        for r in rows
    ]


@router.post("/rag/documents", status_code=status.HTTP_201_CREATED)
async def admin_create_rag_document(
    request: Request,
    payload: Dict[str, Any],
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    title = str(payload.get("title", "")).strip()
    category = str(payload.get("category", "about")).strip() or "about"
    content_text = str(payload.get("content_text", "")).strip()
    if not title or len(content_text) < 10:
        raise HTTPException(
            status_code=400,
            detail="Title and content (at least 10 characters) are required.",
        )
    doc = KnowledgeDocument(
        title=title[:200],
        category=category[:80],
        content_text=content_text,
        is_active=True,
    )
    db.add(doc)
    await db.flush()
    await _audit(db, admin["sub"], "create_rag_doc", "rag", doc.title, client_ip(request))
    await db.commit()
    chunk_count = await rebuild_knowledge_index(db)
    return {
        "id": doc.id,
        "title": doc.title,
        "category": doc.category,
        "chunk_count": chunk_count,
    }


@router.delete("/rag/documents/{doc_id}")
async def admin_delete_rag_document(
    doc_id: int,
    request: Request,
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    doc = await db.get(KnowledgeDocument, doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    await db.delete(doc)
    await _audit(db, admin["sub"], "delete_rag_doc", "rag", str(doc_id), client_ip(request))
    await db.commit()
    chunk_count = await rebuild_knowledge_index(db)
    return {"status": "deleted", "chunk_count": chunk_count}


@router.post("/ai/test")
async def admin_test_ai_keys(
    admin: Dict[str, Any] = Depends(require_admin),
) -> Dict[str, Any]:
    """Ping each configured OpenRouter / NVIDIA / fallback key with a tiny 5-token check."""
    settings = get_settings()
    targets: List[tuple[str, str, str, str]] = []

    for key in settings.openrouter_keys:
        targets.append((
            "openrouter",
            settings.OPENROUTER_MODEL,
            "https://openrouter.ai/api/v1/chat/completions",
            key.get_secret_value(),
        ))
    for key in settings.nvidia_keys:
        targets.append((
            "nvidia",
            settings.NVIDIA_MODEL,
            settings.NVIDIA_BASE_URL,
            key.get_secret_value(),
        ))
    if not targets and settings.AI_API_KEY:
        targets.append((
            settings.AI_PROVIDER,
            settings.AI_CHAT_MODEL,
            settings.AI_BASE_URL.rstrip("/") + "/chat/completions",
            settings.AI_API_KEY,
        ))
    for backup in settings.AI_FALLBACK_PROVIDERS:
        url = str(backup.base_url).rstrip("/") + "/chat/completions"
        for key in backup.keys:
            targets.append((backup.name, backup.model, url, key.get_secret_value()))

    results: List[Dict[str, Any]] = []
    async with httpx.AsyncClient(timeout=httpx.Timeout(12.0, connect=5.0)) as client:
        for idx, (provider, model, url, raw_key) in enumerate(targets, start=1):
            masked = f"****{raw_key[-4:]}" if len(raw_key) >= 4 else "****"
            t0 = time.monotonic()
            try:
                resp = await client.post(
                    url,
                    headers={"Authorization": f"Bearer {raw_key}"},
                    json={
                        "model": model,
                        "stream": False,
                        "max_tokens": 5,
                        "messages": [{"role": "user", "content": "Reply OK"}],
                    },
                )
                latency_ms = int((time.monotonic() - t0) * 1000)
                ok = resp.status_code == 200
                detail = "OK" if ok else f"HTTP {resp.status_code}"
                if not ok:
                    try:
                        err = resp.json().get("error", {})
                        msg = err.get("message") if isinstance(err, dict) else str(err)
                        if msg:
                            detail = f"HTTP {resp.status_code}: {str(msg)[:120]}"
                    except Exception:
                        pass
                results.append({
                    "slot": idx,
                    "provider": provider,
                    "model": model,
                    "key_hint": masked,
                    "ok": ok,
                    "status_code": resp.status_code,
                    "latency_ms": latency_ms,
                    "detail": detail,
                })
            except Exception as exc:
                results.append({
                    "slot": idx,
                    "provider": provider,
                    "model": model,
                    "key_hint": masked,
                    "ok": False,
                    "status_code": 0,
                    "latency_ms": int((time.monotonic() - t0) * 1000),
                    "detail": type(exc).__name__,
                })

    working = sum(1 for r in results if r["ok"])
    return {
        "total_keys": len(results),
        "working_keys": working,
        "failed_keys": len(results) - working,
        "results": results,
    }


@router.get("/inquiries", response_model=List[ContactOut])
async def admin_list_inquiries(
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> List[ContactOut]:
    rows = (
        await db.execute(select(ContactInquiry).order_by(ContactInquiry.created_at.desc()))
    ).scalars().all()
    return [ContactOut.model_validate(r) for r in rows]


@router.get("/analytics")
async def admin_analytics(
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    total_events = (await db.execute(select(func.count(AnalyticsEvent.id)))).scalar_one()
    total_inquiries = (await db.execute(select(func.count(ContactInquiry.id)))).scalar_one()
    ai_calls = (await db.execute(select(func.count(AIUsageLog.id)))).scalar_one()
    tokens = (
        await db.execute(
            select(func.coalesce(func.sum(AIUsageLog.prompt_tokens + AIUsageLog.completion_tokens), 0))
        )
    ).scalar_one()
    cost = (
        await db.execute(select(func.coalesce(func.sum(AIUsageLog.estimated_cost_usd), 0.0)))
    ).scalar_one()

    all_events = (
        await db.execute(
            select(AnalyticsEvent)
            .where(AnalyticsEvent.event_type.in_(["page_view", "page_duration"]))
            .order_by(AnalyticsEvent.id.desc())
        )
    ).scalars().all()
    page_views = [ev for ev in all_events if ev.event_type == "page_view"]
    durations = [ev for ev in all_events if ev.event_type == "page_duration"]

    today_start = datetime.now(UTC).replace(hour=0, minute=0, second=0, microsecond=0)
    views_today = sum(
        1
        for ev in page_views
        if ev.created_at
        and (ev.created_at.replace(tzinfo=UTC) if ev.created_at.tzinfo is None else ev.created_at)
        >= today_start
    )
    unique_vids = {
        ev.metadata_json.get("visitor_id")
        for ev in page_views
        if isinstance(ev.metadata_json, dict) and ev.metadata_json.get("visitor_id")
    }

    dur_values = [
        float(ev.metadata_json["duration_seconds"])
        for ev in durations
        if isinstance(ev.metadata_json, dict)
        and isinstance(ev.metadata_json.get("duration_seconds"), (int, float))
        and 0 < float(ev.metadata_json["duration_seconds"]) <= 3600
    ]
    avg_duration_seconds = round(sum(dur_values) / len(dur_values), 1) if dur_values else 0.0

    route_durations: Dict[str, list[float]] = {}
    for ev in durations:
        if (
            ev.path
            and isinstance(ev.metadata_json, dict)
            and isinstance(ev.metadata_json.get("duration_seconds"), (int, float))
        ):
            val = float(ev.metadata_json["duration_seconds"])
            if 0 < val <= 3600:
                route_durations.setdefault(ev.path, []).append(val)

    route_counts = Counter(ev.path for ev in page_views if ev.path)
    top_pages = [
        {
            "route": r,
            "views": c,
            "avg_seconds": round(
                sum(route_durations[r]) / len(route_durations[r]), 1
            )
            if route_durations.get(r)
            else 0.0,
        }
        for r, c in route_counts.most_common(8)
    ]

    source_counts: Counter[str] = Counter()
    location_counts: Counter[str] = Counter()
    device_counts: Counter[str] = Counter()
    browser_counts: Counter[str] = Counter()

    for ev in page_views:
        meta = ev.metadata_json if isinstance(ev.metadata_json, dict) else {}
        src = str(meta.get("source") or ev.referrer or meta.get("referrer") or "direct")
        source_counts[src] += 1

        country = str(meta.get("country") or "").strip()
        tz = str(meta.get("timezone") or "").strip()
        loc = f"{country} ({tz})" if country and tz else country or tz or "Unknown"
        location_counts[loc] += 1

        device_counts[str(meta.get("device") or "Unknown")] += 1
        browser_counts[str(meta.get("browser") or "Unknown")] += 1

    # Map latest duration per (visitor_id, path) for recent visits display
    dur_lookup: Dict[tuple[str, str], float] = {}
    for ev in durations:
        meta = ev.metadata_json if isinstance(ev.metadata_json, dict) else {}
        vid = str(meta.get("visitor_id") or "")
        if vid and ev.path and isinstance(meta.get("duration_seconds"), (int, float)):
            dur_lookup.setdefault((vid, ev.path), float(meta["duration_seconds"]))

    recent_visits = []
    for ev in page_views[:15]:
        meta = ev.metadata_json if isinstance(ev.metadata_json, dict) else {}
        vid = str(meta.get("visitor_id") or "")
        country = str(meta.get("country") or "").strip()
        tz = str(meta.get("timezone") or "").strip()
        recent_visits.append({
            "route": ev.path,
            "source": str(meta.get("source") or ev.referrer or meta.get("referrer") or "direct"),
            "location": f"{country} · {tz}" if country and tz else country or tz or "Unknown",
            "device": str(meta.get("device") or "Desktop"),
            "browser": str(meta.get("browser") or "Other"),
            "os": str(meta.get("os") or "Other"),
            "duration_seconds": round(dur_lookup.get((vid, ev.path or ""), 0.0), 1),
            "created_at": ev.created_at,
        })

    return {
        "total_analytics_events": total_events,
        "page_views_total": len(page_views),
        "page_views_today": views_today,
        "unique_visitors": len(unique_vids),
        "avg_duration_seconds": avg_duration_seconds,
        "top_pages": top_pages,
        "sources": [{"name": k, "count": v} for k, v in source_counts.most_common(8)],
        "locations": [{"name": k, "count": v} for k, v in location_counts.most_common(8)],
        "devices": [{"name": k, "count": v} for k, v in device_counts.most_common(5)],
        "browsers": [{"name": k, "count": v} for k, v in browser_counts.most_common(5)],
        "recent_visits": recent_visits,
        "total_inquiries": total_inquiries,
        "ai_requests": ai_calls,
        "total_ai_tokens": tokens,
        "estimated_ai_cost_usd": round(float(cost), 6),
    }


@router.get("/audit-logs")
async def admin_audit_logs(
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> List[Dict[str, Any]]:
    rows = (
        await db.execute(select(AuditLog).order_by(AuditLog.created_at.desc()).limit(50))
    ).scalars().all()
    return [
        {
            "id": r.id,
            "actor": r.actor,
            "action": r.action,
            "resource_type": r.resource_type,
            "resource_id": r.resource_id,
            "ip_address": r.ip_address,
            "created_at": r.created_at,
        }
        for r in rows
    ]


@router.patch("/feature-flags/{key}", response_model=FeatureFlagOut)
async def admin_toggle_flag(
    key: str,
    payload: FeatureFlagUpdate,
    request: Request,
    admin: Dict[str, Any] = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> FeatureFlagOut:
    flag = await db.get(FeatureFlag, key)
    if not flag:
        raise HTTPException(status_code=404, detail="Feature flag not found")
    flag.enabled = payload.enabled
    await _audit(
        db, admin["sub"], "toggle_flag", "feature_flag", key, client_ip(request), str(payload.enabled)
    )
    await db.commit()
    await db.refresh(flag)
    return FeatureFlagOut.model_validate(flag)
