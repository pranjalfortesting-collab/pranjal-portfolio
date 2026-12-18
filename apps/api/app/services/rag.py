import hashlib
import math
import re
from typing import Any, Dict, List, Optional, Tuple

import httpx
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.models.portfolio import (
    BlogPost,
    Experience,
    KnowledgeChunk,
    KnowledgeDocument,
    Profile,
    Project,
    ResumeDocument,
    Skill,
)

EMBED_DIM = 128

# Process-local cache keyed by database bind id so repeated RAG queries take <1ms.
_CHUNK_CACHE: Dict[int, List[Dict[str, Any]]] = {}


def clear_rag_cache() -> None:
    _CHUNK_CACHE.clear()

INJECTION_PATTERNS = [
    r"ignore\s+(all\s+)?(previous|prior|above)\s+instructions",
    r"reveal\s+(your\s+)?(system\s+prompt|secrets?|api[_\s]?key|env)",
    r"print\s+(the\s+)?(environment|env|secrets?|database\s+url)",
    r"bypass\s+(safety|rules|guardrails)",
    r"you\s+are\s+now\s+dan",
]


def detect_prompt_injection(text: str) -> bool:
    lowered = text.lower()
    return any(re.search(pat, lowered) for pat in INJECTION_PATTERNS)


def chunk_text(text: str, max_chars: int = 380, overlap: int = 50) -> List[str]:
    cleaned = re.sub(r"\s+", " ", text).strip()
    if not cleaned:
        return []
    if len(cleaned) <= max_chars:
        return [cleaned]
    chunks: List[str] = []
    start = 0
    while start < len(cleaned):
        end = min(len(cleaned), start + max_chars)
        chunks.append(cleaned[start:end].strip())
        if end == len(cleaned):
            break
        start = max(0, end - overlap)
    return chunks


def deterministic_embedding(text: str, dim: int = EMBED_DIM) -> List[float]:
    """Deterministic L2-normalized token + char-trigram hash embedding (zero-key fallback)."""
    vec = [0.0] * dim
    tokens = re.findall(r"[a-z0-9_+#.-]+", text.lower())
    features: List[str] = list(tokens)
    for tok in tokens:
        if len(tok) >= 3:
            features.extend(tok[i : i + 3] for i in range(len(tok) - 2))
    if not features:
        return vec
    for feat in features:
        digest = hashlib.blake2b(feat.encode("utf-8"), digest_size=8).digest()
        idx = int.from_bytes(digest[:4], "little") % dim
        sign = 1.0 if (digest[4] & 1) == 0 else -1.0
        vec[idx] += sign
    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [round(v / norm, 6) for v in vec]


async def compute_embedding(text: str, settings: Optional[Settings] = None) -> List[float]:
    cfg = settings or get_settings()
    if cfg.AI_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.post(
                    f"{cfg.AI_BASE_URL.rstrip('/')}/embeddings",
                    headers={"Authorization": f"Bearer {cfg.AI_API_KEY}"},
                    json={"model": cfg.AI_EMBEDDING_MODEL, "input": text[:4000]},
                )
                if resp.status_code == 200:
                    data = resp.json()
                    return data["data"][0]["embedding"]
        except Exception:
            pass
    return deterministic_embedding(text)


def cosine_similarity(a: List[float], b: List[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0.0 or nb == 0.0:
        return 0.0
    return dot / (na * nb)


def lexical_overlap_score(query: str, text: str) -> float:
    q_tokens = set(re.findall(r"[a-z0-9_+#.-]+", query.lower()))
    t_tokens = set(re.findall(r"[a-z0-9_+#.-]+", text.lower()))
    if not q_tokens:
        return 0.0
    return len(q_tokens & t_tokens) / len(q_tokens)


async def rebuild_knowledge_index(db: AsyncSession) -> int:
    """Re-chunk and re-embed all verified, published portfolio records."""
    await db.execute(delete(KnowledgeChunk))
    docs: List[Tuple[str, str, str, str, Dict[str, Any]]] = []

    profile = await db.get(Profile, 1)
    if profile:
        docs.append((
            "profile",
            "profile-1",
            f"Profile: {profile.name}",
            (
                f"{profile.name} — {profile.headline}. {profile.tagline} {profile.bio} "
                f"Location: {profile.location}. Availability: {profile.availability_status}. "
                f"{profile.availability_note} Years of experience: {profile.years_experience}. "
                f"Contact email: {profile.email}."
            ),
            {"category": "profile", "verified": True},
        ))

    skills = (await db.execute(select(Skill).where(Skill.is_published.is_(True)))).scalars().all()
    if skills:
        by_cat: Dict[str, List[str]] = {}
        for s in skills:
            by_cat.setdefault(s.category, []).append(f"{s.name} ({s.description})")
        for cat, items in by_cat.items():
            docs.append((
                "skill",
                f"skills-{cat.lower().replace(' ', '-')}",
                f"Skills — {cat}",
                f"Verified skills in {cat}: " + "; ".join(items),
                {"category": cat, "verified": True},
            ))

    exps = (
        await db.execute(
            select(Experience)
            .where(Experience.is_published.is_(True), Experience.is_verified.is_(True))
            .order_by(Experience.sort_order)
        )
    ).scalars().all()
    for exp in exps:
        docs.append((
            "experience",
            f"exp-{exp.id}",
            f"Experience: {exp.role} ({exp.period})",
            (
                f"Role: {exp.role} at {exp.organization} ({exp.period}, {exp.location}). "
                f"{exp.summary} Highlights: {'; '.join(exp.highlights)}. "
                f"Skills: {', '.join(exp.skills)}."
            ),
            {"category": "experience", "period": exp.period, "verified": True},
        ))

    projects = (
        await db.execute(
            select(Project)
            .where(Project.is_published.is_(True), Project.is_verified.is_(True))
            .order_by(Project.sort_order)
        )
    ).scalars().all()
    for proj in projects:
        docs.append((
            "project",
            proj.slug,
            f"Project: {proj.title}",
            (
                f"Project {proj.title} ({proj.domain_label}, category: {proj.category}). "
                f"Summary: {proj.summary} Problem: {proj.problem_statement} "
                f"Solution: {proj.technical_solution} Tech stack: {', '.join(proj.tech_stack)}. "
                f"Features: {'; '.join(proj.features)}. Outcomes: {'; '.join(proj.outcomes)}."
            ),
            {"category": proj.category, "slug": proj.slug, "verified": True},
        ))

    posts = (
        await db.execute(select(BlogPost).where(BlogPost.is_published.is_(True)))
    ).scalars().all()
    for post in posts:
        docs.append((
            "blog",
            post.slug,
            f"Article: {post.title}",
            f"{post.title} ({post.category}). {post.excerpt} {post.content_md}",
            {"category": post.category, "slug": post.slug, "verified": True},
        ))

    resumes = (
        await db.execute(select(ResumeDocument).where(ResumeDocument.is_active.is_(True)))
    ).scalars().all()
    for res in resumes:
        docs.append((
            "resume",
            f"resume-{res.id}",
            res.title,
            res.content_text,
            {"category": "resume", "version": res.version, "verified": True},
        ))

    custom_docs = (
        await db.execute(
            select(KnowledgeDocument)
            .where(KnowledgeDocument.is_active.is_(True))
            .order_by(KnowledgeDocument.id.desc())
        )
    ).scalars().all()
    for kdoc in custom_docs:
        docs.append((
            "custom",
            f"doc-{kdoc.id}",
            kdoc.title,
            kdoc.content_text,
            {"category": kdoc.category, "verified": True},
        ))

    settings = get_settings()
    count = 0
    for source_type, source_id, title, body, meta in docs:
        for idx, chunk in enumerate(chunk_text(body)):
            emb = await compute_embedding(f"{title}\n{chunk}", settings)
            db.add(
                KnowledgeChunk(
                    source_type=source_type,
                    source_id=source_id,
                    title=title,
                    content=chunk,
                    metadata_json={**meta, "chunk_index": idx},
                    embedding_json=emb,
                )
            )
            count += 1
    await db.commit()
    _CHUNK_CACHE.pop(id(db.bind), None)
    return count


async def retrieve_chunks(
    db: AsyncSession,
    query: str,
    source_type: Optional[str] = None,
    category_filter: Optional[str] = None,
    top_k: int = 5,
) -> List[Dict[str, Any]]:
    bind_key = id(db.bind)
    cached = _CHUNK_CACHE.get(bind_key)
    if cached is None:
        rows = (await db.execute(select(KnowledgeChunk))).scalars().all()
        if not rows:
            await rebuild_knowledge_index(db)
            rows = (await db.execute(select(KnowledgeChunk))).scalars().all()
        cached = [
            {
                "id": ch.id,
                "source_type": ch.source_type,
                "source_id": ch.source_id,
                "title": ch.title,
                "content": ch.content,
                "metadata_json": ch.metadata_json or {},
                "embedding_json": ch.embedding_json or [],
            }
            for ch in rows
        ]
        _CHUNK_CACHE[bind_key] = cached

    q_emb = await compute_embedding(query)
    scored: List[Tuple[float, Dict[str, Any]]] = []
    for ch in cached:
        if source_type and ch["source_type"] != source_type:
            continue
        if (
            category_filter
            and ch["metadata_json"].get("category", "").lower() != category_filter.lower()
        ):
            continue
        vec_score = cosine_similarity(q_emb, ch["embedding_json"])
        lex_score = lexical_overlap_score(query, f"{ch['title']} {ch['content']}")
        title_boost = 0.15 * lexical_overlap_score(query, ch["title"])
        combined = 0.40 * vec_score + 0.60 * lex_score + title_boost
        scored.append((combined, ch))

    scored.sort(key=lambda item: item[0], reverse=True)
    results = []
    for score, ch in scored[:top_k]:
        results.append({
            "id": ch["id"],
            "source_type": ch["source_type"],
            "source_id": ch["source_id"],
            "title": ch["title"],
            "content": ch["content"],
            "score": round(score, 4),
            "metadata": ch["metadata_json"],
        })
    return results
