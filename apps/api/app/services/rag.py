from difflib import SequenceMatcher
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
    n = len(cleaned)
    while start < n:
        end = min(n, start + max_chars)
        if end < n:
            space_idx = cleaned.rfind(" ", start + max_chars // 2, end)
            if space_idx > start:
                end = space_idx
        chunks.append(cleaned[start:end].strip())
        if end == n:
            break
        next_start = max(0, end - overlap)
        if next_start > 0 and cleaned[next_start - 1] != " ":
            space_next = cleaned.find(" ", next_start, end)
            if space_next != -1:
                next_start = space_next + 1
        start = next_start if next_start > start else end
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


_STOPWORDS = {
    "how", "many", "much", "what", "which", "who", "where", "when", "why",
    "is", "are", "was", "were", "do", "does", "did", "can", "could", "would",
    "should", "have", "has", "had", "the", "a", "an", "in", "on", "at", "for",
    "of", "to", "with", "about", "tell", "me", "give", "show", "you", "your",
    "he", "his", "pranjal", "shrivastava", "i", "my", "we", "they", "it",
}

_QUERY_ALIASES: Dict[str, Tuple[str, ...]] = {
    "exprince": ("experience", "years", "career"),
    "exprience": ("experience", "years", "career"),
    "experince": ("experience", "years", "career"),
    "experience": ("experience", "years", "career"),
    "exp": ("experience", "years", "career"),
    "yr": ("years", "experience"),
    "yrs": ("years", "experience"),
    "year": ("years", "experience"),
    "years": ("years", "experience"),
    "proj": ("project", "projects"),
    "projs": ("project", "projects"),
    "biggest": ("projects", "production", "e-nagarpalika", "door-to-door", "trade", "license", "pos"),
    "best": ("projects", "production", "e-nagarpalika", "door-to-door", "trade", "license", "pos"),
    "top": ("projects", "production", "e-nagarpalika", "door-to-door", "trade", "license", "pos"),
    "main": ("projects", "production", "e-nagarpalika", "door-to-door", "trade", "license", "pos"),
    "major": ("projects", "production", "e-nagarpalika", "door-to-door", "trade", "license", "pos"),
    "flagship": ("projects", "production", "e-nagarpalika", "door-to-door", "trade", "license", "pos"),
    "skil": ("skill", "skills"),
    "tech": ("technology", "stack", "skills"),
    "gov": ("government", "e-nagarpalika", "municipal", "ulb"),
    "govt": ("government", "e-nagarpalika", "municipal", "ulb"),
    "government": ("government", "e-nagarpalika", "municipal", "ulb"),
    "nagarpalika": ("e-nagarpalika", "door-to-door", "trade", "license"),
    "hire": ("availability", "contact", "email"),
    "reach": ("contact", "email", "linkedin"),
    "cv": ("resume", "experience", "career"),
    "resume": ("resume", "experience", "career"),
}


def _extract_query_tokens(query: str) -> List[str]:
    raw = re.findall(r"[a-z0-9_+#.-]+", query.lower())
    filtered = [t for t in raw if t not in _STOPWORDS]
    tokens = filtered or raw
    expanded: List[str] = []
    seen = set()
    for tok in tokens:
        for cand in (tok, *_QUERY_ALIASES.get(tok, ())):
            if cand not in seen:
                seen.add(cand)
                expanded.append(cand)
    return expanded


def lexical_overlap_score(query: str, text: str) -> float:
    q_tokens = _extract_query_tokens(query)
    if not q_tokens:
        return 0.0
    t_tokens = set(re.findall(r"[a-z0-9_+#.-]+", text.lower())) - _STOPWORDS
    if not t_tokens:
        return 0.0
    matched = 0.0
    for qt in q_tokens:
        if qt in t_tokens:
            matched += 1.0
        elif len(qt) >= 4 and any(
            tt.startswith(qt[:4]) or SequenceMatcher(None, qt, tt).ratio() >= 0.78
            for tt in t_tokens
            if len(tt) >= 4
        ):
            matched += 0.8
    return min(1.0, matched / len(q_tokens))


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

    q_tokens = _extract_query_tokens(query)
    expanded_query = " ".join(q_tokens) or query
    is_project_query = any(
        t in q_tokens for t in ("project", "projects", "biggest", "best", "top", "main", "major", "flagship")
    )
    q_emb = await compute_embedding(expanded_query)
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
        title_boost = 0.20 * lexical_overlap_score(query, ch["title"])
        status_adj = 0.0
        if is_project_query:
            low_text = f"{ch['title']} {ch['content']}".lower()
            if "explored / roadmap" in low_text or "proposed " in low_text:
                status_adj = -0.15
            elif ch["source_type"] in ("project", "custom") and any(
                kw in low_text
                for kw in ("e-nagarpalika", "door-to-door", "trade license", "multi-store pos", "travel & expense", "production")
            ):
                status_adj = 0.12
        combined = 0.40 * vec_score + 0.60 * lex_score + title_boost + status_adj
        scored.append((combined, ch))

    scored.sort(key=lambda item: item[0], reverse=True)
    results = []
    seen_sources = set()
    for score, ch in scored:
        source_key = (ch["source_type"], ch["source_id"])
        if source_key in seen_sources:
            continue
        seen_sources.add(source_key)
        results.append({
            "id": ch["id"],
            "source_type": ch["source_type"],
            "source_id": ch["source_id"],
            "title": ch["title"],
            "content": ch["content"],
            "score": round(score, 4),
            "metadata": ch["metadata_json"],
        })
        if len(results) >= top_k:
            break
    return results
