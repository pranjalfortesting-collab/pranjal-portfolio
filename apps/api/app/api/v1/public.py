from pathlib import Path
from typing import Any, Dict, List, Optional

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.responses import FileResponse, PlainTextResponse, Response
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.security import client_ip, rate_limiter
from app.db.session import get_db
from app.models.portfolio import (
    AnalyticsEvent,
    BlogPost,
    ContactInquiry,
    Experience,
    FeatureFlag,
    Profile,
    Project,
    ResumeDocument,
    Skill,
)
from app.schemas.portfolio import (
    AnalyticsEventCreate,
    BlogPostOut,
    ContactCreate,
    ContactOut,
    ExperienceOut,
    FeatureFlagOut,
    ProfileOut,
    ProjectOut,
    SkillOut,
)

router = APIRouter(tags=["Public Portfolio"])


@router.get("/health")
async def health_check(db: AsyncSession = Depends(get_db)) -> Dict[str, Any]:
    await db.execute(select(1))
    settings = get_settings()
    return {
        "status": "ok",
        "service": settings.APP_NAME,
        "environment": settings.ENVIRONMENT,
        "ai_mode": "llm_configured" if settings.openrouter_keys or settings.AI_API_KEY or settings.AI_FALLBACK_PROVIDERS else "deterministic_fallback",
    }


@router.get("/profile", response_model=ProfileOut)
async def get_profile(db: AsyncSession = Depends(get_db)) -> ProfileOut:
    profile = await db.get(Profile, 1)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return ProfileOut.model_validate(profile)


@router.get("/skills", response_model=List[SkillOut])
async def list_skills(
    category: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
) -> List[SkillOut]:
    stmt = select(Skill).where(Skill.is_published.is_(True))
    if category:
        stmt = stmt.where(func.lower(Skill.category) == category.lower())
    rows = (await db.execute(stmt.order_by(Skill.category, Skill.name))).scalars().all()
    return [SkillOut.model_validate(r) for r in rows]


@router.get("/experience", response_model=List[ExperienceOut])
async def list_experience(db: AsyncSession = Depends(get_db)) -> List[ExperienceOut]:
    stmt = (
        select(Experience)
        .where(Experience.is_published.is_(True), Experience.is_verified.is_(True))
        .order_by(Experience.sort_order)
    )
    rows = (await db.execute(stmt)).scalars().all()
    return [ExperienceOut.model_validate(r) for r in rows]


@router.get("/projects", response_model=Dict[str, Any])
async def list_projects(
    category: Optional[str] = None,
    featured: Optional[bool] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    stmt = select(Project).where(Project.is_published.is_(True))
    if category and category.lower() != "all":
        stmt = stmt.where(func.lower(Project.category) == category.lower())
    if featured is not None:
        stmt = stmt.where(Project.is_featured.is_(featured))

    total = (await db.execute(select(func.count()).select_from(stmt.subquery()))).scalar_one()
    rows = (
        await db.execute(
            stmt.order_by(Project.sort_order).offset((page - 1) * page_size).limit(page_size)
        )
    ).scalars().all()
    return {
        "items": [ProjectOut.model_validate(r) for r in rows],
        "total": total,
        "page": page,
        "page_size": page_size,
    }


@router.get("/projects/{slug}", response_model=ProjectOut)
async def get_project(slug: str, db: AsyncSession = Depends(get_db)) -> ProjectOut:
    stmt = select(Project).where(Project.slug == slug, Project.is_published.is_(True))
    project = (await db.execute(stmt)).scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return ProjectOut.model_validate(project)


@router.get("/resume")
async def get_resume_metadata(db: AsyncSession = Depends(get_db)) -> Dict[str, Any]:
    stmt = select(ResumeDocument).where(ResumeDocument.is_active.is_(True)).order_by(ResumeDocument.id.desc())
    doc = (await db.execute(stmt)).scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Active resume not found")
    return {
        "title": doc.title,
        "filename": doc.filename,
        "version": doc.version,
        "uploaded_at": doc.uploaded_at,
        "content_text": doc.content_text,
        "download_url": "/api/v1/resume/download",
    }


RESUME_PDF_PATH = Path(__file__).resolve().parents[2] / "assets" / "Pranjal-Shrivastava-Final.pdf"


@router.get("/resume/download")
async def download_resume(db: AsyncSession = Depends(get_db)) -> Response:
    if RESUME_PDF_PATH.is_file():
        return FileResponse(
            path=RESUME_PDF_PATH,
            media_type="application/pdf",
            filename="Pranjal-Shrivastava-Final.pdf",
        )
    stmt = select(ResumeDocument).where(ResumeDocument.is_active.is_(True)).order_by(ResumeDocument.id.desc())
    doc = (await db.execute(stmt)).scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Active resume not found")
    return PlainTextResponse(
        content=doc.content_text,
        headers={"Content-Disposition": f'attachment; filename="{doc.filename}"'},
    )


@router.get("/blog", response_model=Dict[str, Any])
async def list_blog_posts(
    category: Optional[str] = None,
    q: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    stmt = select(BlogPost).where(BlogPost.is_published.is_(True))
    if category and category.lower() != "all":
        stmt = stmt.where(func.lower(BlogPost.category) == category.lower())
    if q:
        like_q = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(BlogPost.title.ilike(like_q), BlogPost.excerpt.ilike(like_q), BlogPost.content_md.ilike(like_q))
        )
    total = (await db.execute(select(func.count()).select_from(stmt.subquery()))).scalar_one()
    rows = (
        await db.execute(
            stmt.order_by(BlogPost.published_at.desc()).offset((page - 1) * page_size).limit(page_size)
        )
    ).scalars().all()
    return {
        "items": [BlogPostOut.model_validate(r) for r in rows],
        "total": total,
        "page": page,
        "page_size": page_size,
    }


@router.get("/blog/{slug}", response_model=BlogPostOut)
async def get_blog_post(slug: str, db: AsyncSession = Depends(get_db)) -> BlogPostOut:
    stmt = select(BlogPost).where(BlogPost.slug == slug, BlogPost.is_published.is_(True))
    post = (await db.execute(stmt)).scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=404, detail="Blog post not found")
    return BlogPostOut.model_validate(post)


@router.post("/contact", response_model=ContactOut, status_code=status.HTTP_201_CREATED)
async def submit_contact(
    payload: ContactCreate,
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> ContactOut:
    rate_limiter.check(f"contact:{client_ip(request)}", limit=5, window_seconds=60)
    inquiry = ContactInquiry(**payload.model_dump())
    db.add(inquiry)
    await db.commit()
    await db.refresh(inquiry)
    return ContactOut.model_validate(inquiry)


@router.get("/feature-flags", response_model=List[FeatureFlagOut])
async def list_feature_flags(db: AsyncSession = Depends(get_db)) -> List[FeatureFlagOut]:
    rows = (await db.execute(select(FeatureFlag).order_by(FeatureFlag.key))).scalars().all()
    return [FeatureFlagOut.model_validate(r) for r in rows]


@router.get("/github/projects")
async def get_github_projects() -> Dict[str, Any]:
    settings = get_settings()
    if not settings.GITHUB_USERNAME:
        return {
            "configured": False,
            "username": None,
            "repositories": [],
            "note": "Configure GITHUB_USERNAME in environment to display live public GitHub repositories.",
        }
    headers = {"Accept": "application/vnd.github+json"}
    if settings.GITHUB_TOKEN:
        headers["Authorization"] = f"Bearer {settings.GITHUB_TOKEN}"
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                f"https://api.github.com/users/{settings.GITHUB_USERNAME}/repos",
                params={"sort": "updated", "per_page": 6, "type": "public"},
                headers=headers,
            )
            if resp.status_code != 200:
                return {"configured": True, "username": settings.GITHUB_USERNAME, "repositories": []}
            repos = [
                {
                    "name": r["name"],
                    "description": r.get("description") or "",
                    "html_url": r["html_url"],
                    "language": r.get("language") or "Other",
                    "stargazers_count": r.get("stargazers_count", 0),
                    "forks_count": r.get("forks_count", 0),
                    "updated_at": r.get("updated_at"),
                }
                for r in resp.json()
                if not r.get("fork")
            ]
            return {"configured": True, "username": settings.GITHUB_USERNAME, "repositories": repos}
    except Exception:
        return {"configured": True, "username": settings.GITHUB_USERNAME, "repositories": []}


def _parse_ua_summary(ua: str) -> tuple[str, str]:
    low = ua.lower()
    if "edg/" in low:
        browser = "Edge"
    elif "chrome/" in low and "chromium" not in low:
        browser = "Chrome"
    elif "firefox/" in low:
        browser = "Firefox"
    elif "safari/" in low and "chrome/" not in low:
        browser = "Safari"
    else:
        browser = "Other"

    if "iphone" in low or "ipad" in low or "ios" in low:
        os_name = "iOS"
    elif "android" in low:
        os_name = "Android"
    elif "windows" in low:
        os_name = "Windows"
    elif "mac os" in low or "macintosh" in low:
        os_name = "macOS"
    elif "linux" in low:
        os_name = "Linux"
    else:
        os_name = "Other"
    return browser, os_name


@router.post("/analytics/events", status_code=status.HTTP_202_ACCEPTED)
async def record_analytics_event(
    payload: AnalyticsEventCreate,
    request: Request,
    db: AsyncSession = Depends(get_db),
) -> Dict[str, str]:
    data = payload.model_dump()
    meta = dict(data.get("metadata_json") or {})

    country = (
        request.headers.get("cf-ipcountry")
        or request.headers.get("x-vercel-ip-country")
        or request.headers.get("x-country-code")
        or ""
    ).strip()
    if country and country.upper() != "XX":
        meta.setdefault("country", country.upper())

    ua = request.headers.get("user-agent", "")
    if ua:
        browser, os_name = _parse_ua_summary(ua)
        meta.setdefault("browser", browser)
        meta.setdefault("os", os_name)

    data["metadata_json"] = meta
    db.add(AnalyticsEvent(**data))
    await db.commit()
    return {"status": "recorded"}
