"""Compare a job description with published portfolio records."""

import re
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.portfolio import Experience, Profile, Project, Skill

COMMON_TECH_TERMS = [
    "python",
    "fastapi",
    "frappe",
    "erpnext",
    "django",
    "flask",
    "postgresql",
    "mariadb",
    "mysql",
    "pgvector",
    "docker",
    "kubernetes",
    "aws",
    "gcp",
    "react",
    "next.js",
    "nextjs",
    "typescript",
    "javascript",
    "tailwind",
    "graphql",
    "redis",
    "celery",
    "rest api",
    "mcp",
    "rag",
    "llm",
    "langchain",
    "ci/cd",
    "github actions",
    "linux",
    "terraform",
    "go",
    "rust",
]


async def match_job_description(
    db: AsyncSession,
    job_description: str,
    role_title: str | None = None,
) -> dict[str, Any]:
    jd_lower = job_description.lower()
    skills = (await db.execute(select(Skill).where(Skill.is_published.is_(True)))).scalars().all()
    projects = (
        (
            await db.execute(
                select(Project).where(Project.is_published.is_(True), Project.is_verified.is_(True))
            )
        )
        .scalars()
        .all()
    )
    experiences = (
        (
            await db.execute(
                select(Experience).where(
                    Experience.is_published.is_(True), Experience.is_verified.is_(True)
                )
            )
        )
        .scalars()
        .all()
    )
    profile = await db.get(Profile, 1)

    matched_skills: list[str] = []
    for sk in skills:
        tokens = [t for t in re.split(r"[/,&\s]+", sk.name.lower()) if len(t) >= 2]
        if sk.name.lower() in jd_lower or any(
            re.search(rf"\b{re.escape(t)}\b", jd_lower) for t in tokens
        ):
            matched_skills.append(sk.name)

    # Build full verified corpus across skills, projects, experience, and profile
    verified_parts: list[str] = [s.name for s in skills] + [s.description for s in skills]
    for p in projects:
        verified_parts.extend([p.title, p.summary, p.technical_solution, *p.tech_stack])
    for e in experiences:
        verified_parts.extend([e.role, e.organization, e.summary, *e.skills, *e.highlights])
    if profile:
        verified_parts.extend([profile.headline, profile.tagline, profile.bio])
    verified_corpus = " ".join(verified_parts).lower()

    # Equivalent / closely related technologies already demonstrated in verified work
    equivalents = {
        "erpnext": ("frappe", "erp"),
        "postgresql": ("postgres", "sql", "mariadb"),
        "mysql": ("mariadb", "sql"),
        "nextjs": ("next.js", "react"),
        "next.js": ("nextjs", "react"),
        "rest api": ("fastapi", "api"),
    }

    matched_lower = " ".join(matched_skills).lower()
    missing_skills: list[str] = []
    for term in COMMON_TECH_TERMS:
        if not re.search(rf"\b{re.escape(term)}\b", jd_lower):
            continue
        if term in matched_lower or term in verified_corpus:
            continue
        if any(eq in verified_corpus for eq in equivalents.get(term, ())):
            continue
        missing_skills.append(term.title() if len(term) > 3 else term.upper())

    relevant_projects: list[dict[str, str]] = []
    for p in projects:
        haystack = f"{p.title} {p.summary} {' '.join(p.tech_stack)}".lower()
        overlap = sum(1 for ms in matched_skills if ms.lower().split()[0] in haystack)
        if overlap > 0 or any(w in haystack for w in re.findall(r"[a-z]{4,}", jd_lower)[:15]):
            relevant_projects.append(
                {
                    "slug": p.slug,
                    "title": p.title,
                    "domain": p.domain_label,
                    "summary": p.summary,
                }
            )

    relevant_exp = [
        {"role": e.role, "organization": e.organization, "period": e.period, "summary": e.summary}
        for e in experiences
    ]

    interview_topics = []
    if any("frappe" in s.lower() or "erp" in s.lower() for s in matched_skills):
        interview_topics.append(
            "DocType modeling, doc_events hooks, and permission boundaries in Frappe/ERPNext"
        )
    if any("python" in s.lower() or "fastapi" in s.lower() for s in matched_skills):
        interview_topics.append(
            "Async FastAPI service design, REST integrations, and offline-tolerant sync patterns"
        )
    if any(
        "sql" in s.lower() or "mariadb" in s.lower() or "postgres" in s.lower()
        for s in matched_skills
    ):
        interview_topics.append(
            "Query optimization for MIS reporting and unified financial ledgers"
        )
    if not interview_topics:
        interview_topics.append(
            "Translating manual operational workflows into auditable backend systems"
        )

    summary = (
        f"{profile.name if profile else 'Pranjal Shrivastava'} works on custom ERP software, "
        "applied AI, chatbot integrations, REST APIs, and workflow automation. "
        f"Against this job description, {len(matched_skills)} verified skills and {len(relevant_projects)} "
        f"published case studies align directly."
    )

    refs = [
        {"type": "project", "id": p["slug"], "title": p["title"]} for p in relevant_projects[:4]
    ]
    return {
        "role_title": role_title or "Evaluated Role",
        "matching_verified_skills": matched_skills,
        "relevant_projects": relevant_projects[:5],
        "relevant_experience": relevant_exp,
        "missing_or_unverified_skills": missing_skills[:10],
        "suggested_interview_topics": interview_topics,
        "candidate_summary": summary,
        "supporting_references": refs,
        "disclaimer": (
            "Informational alignment summary based solely on verified portfolio records. "
            "This is not an automated hiring decision or objective suitability score."
        ),
    }
