import hmac
import os
import time
from collections import deque
from typing import Any, Deque, Dict, List, Optional

import httpx
from mcp.server.fastmcp import FastMCP
from pydantic import Field

MCP_API_BASE_URL = os.getenv("MCP_API_BASE_URL", "http://localhost:8000/api/v1").rstrip("/")
MCP_PORT = int(os.getenv("MCP_PORT", "8001"))
MCP_PRIVATE_TOKEN = os.getenv("MCP_PRIVATE_TOKEN", "")
MCP_RATE_LIMIT_PER_MIN = int(os.getenv("MCP_RATE_LIMIT_PER_MIN", "60"))

_call_timestamps: Deque[float] = deque()


def _check_rate_limit() -> None:
    now = time.monotonic()
    while _call_timestamps and _call_timestamps[0] < now - 60.0:
        _call_timestamps.popleft()
    if len(_call_timestamps) >= MCP_RATE_LIMIT_PER_MIN:
        raise ValueError("MCP tool rate limit exceeded. Please retry in a minute.")
    _call_timestamps.append(now)


async def _api_get(path: str, params: Optional[Dict[str, Any]] = None) -> Any:
    _check_rate_limit()
    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.get(f"{MCP_API_BASE_URL}{path}", params=params)
        resp.raise_for_status()
        return resp.json()


async def _api_post(path: str, payload: Dict[str, Any]) -> Any:
    _check_rate_limit()
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post(f"{MCP_API_BASE_URL}{path}", json=payload)
        resp.raise_for_status()
        return resp.json()


mcp = FastMCP(
    "Pranjal Shrivastava Portfolio",
    host="0.0.0.0",
    port=MCP_PORT,
    stateless_http=True,
)


@mcp.tool()
async def get_profile() -> Dict[str, Any]:
    """Return Pranjal Shrivastava's verified public developer profile."""
    return await _api_get("/profile")


@mcp.tool()
async def get_skills(
    category: Optional[str] = Field(
        default=None,
        max_length=80,
        description="Optional skill category filter (e.g. 'ERP systems', 'Backend development').",
    )
) -> List[Dict[str, Any]]:
    """Return verified technical skills grouped by category (without fabricated proficiency scores)."""
    params = {"category": category} if category else None
    return await _api_get("/skills", params=params)


@mcp.tool()
async def get_experience() -> List[Dict[str, Any]]:
    """Return Pranjal Shrivastava's verified career journey and experience records."""
    return await _api_get("/experience")


@mcp.tool()
async def list_projects(
    category: Optional[str] = Field(
        default=None,
        max_length=80,
        description="Optional project category filter (Government, Retail, Automation, AI, MCP).",
    )
) -> Dict[str, Any]:
    """List published and verified portfolio case studies."""
    params = {"category": category} if category else None
    return await _api_get("/projects", params=params)


@mcp.tool()
async def get_project_details(
    slug: str = Field(
        ...,
        min_length=2,
        max_length=140,
        pattern=r"^[a-z0-9-]+$",
        description="URL slug of a published project.",
    )
) -> Dict[str, Any]:
    """Get full case study details for a published project by slug."""
    return await _api_get(f"/projects/{slug}")


@mcp.tool()
async def search_portfolio(
    query: str = Field(..., min_length=2, max_length=300, description="Semantic search query."),
    top_k: int = Field(default=5, ge=1, le=10, description="Number of results to return."),
) -> Dict[str, Any]:
    """Search verified portfolio knowledge chunks using semantic + lexical retrieval."""
    return await _api_post("/ai/search", {"query": query, "top_k": top_k})


@mcp.tool()
async def get_resume() -> Dict[str, Any]:
    """Retrieve the active verified resume metadata, text content, and download URL."""
    return await _api_get("/resume")


@mcp.tool()
async def match_job_description(
    job_description: str = Field(
        ...,
        min_length=20,
        max_length=10000,
        description="Job description text to evaluate against verified skills and projects.",
    ),
    role_title: Optional[str] = Field(default=None, max_length=160),
) -> Dict[str, Any]:
    """Evaluate a job description against verified portfolio skills, projects, and experience."""
    return await _api_post(
        "/recruiter/match",
        {"job_description": job_description, "role_title": role_title},
    )


@mcp.tool()
async def get_contact_info() -> Dict[str, Any]:
    """Return public contact email and professional profile links."""
    profile = await _api_get("/profile")
    return {
        "name": profile.get("name"),
        "email": profile.get("email"),
        "location": profile.get("location"),
        "github_url": profile.get("github_url"),
        "linkedin_url": profile.get("linkedin_url"),
        "youtube_url": profile.get("youtube_url"),
        "calendar_url": profile.get("calendar_url"),
    }


@mcp.tool()
async def get_availability() -> Dict[str, Any]:
    """Return current professional availability status and engagement preferences."""
    profile = await _api_get("/profile")
    return {
        "availability_status": profile.get("availability_status"),
        "availability_note": profile.get("availability_note"),
        "location": profile.get("location"),
    }


@mcp.tool()
async def get_github_projects() -> Dict[str, Any]:
    """Return configured public GitHub repositories."""
    return await _api_get("/github/projects")


@mcp.tool()
async def get_private_recruiter_brief(
    bearer_token: str = Field(..., min_length=8, description="Configured MCP_PRIVATE_TOKEN.")
) -> Dict[str, Any]:
    """Optional authenticated tool returning a structured recruiter brief when MCP_PRIVATE_TOKEN is set."""
    if not MCP_PRIVATE_TOKEN:
        raise ValueError("Private MCP tools are disabled (MCP_PRIVATE_TOKEN is not configured).")
    if not hmac.compare_digest(bearer_token, MCP_PRIVATE_TOKEN):
        raise ValueError("Unauthorized: invalid MCP private token.")
    profile = await _api_get("/profile")
    exp = await _api_get("/experience")
    return {"profile": profile, "experience": exp, "access": "authenticated_private"}


@mcp.resource("portfolio://profile")
async def resource_profile() -> str:
    """Public developer profile as JSON text."""
    import json
    return json.dumps(await _api_get("/profile"), indent=2)


@mcp.resource("portfolio://resume")
async def resource_resume() -> str:
    """Active verified resume text."""
    data = await _api_get("/resume")
    return data.get("content_text", "")


@mcp.resource("portfolio://projects/{slug}")
async def resource_project(slug: str) -> str:
    """Published project case study documentation."""
    import json
    return json.dumps(await _api_get(f"/projects/{slug}"), indent=2)


@mcp.prompt()
def candidate_summary_prompt(target_role: str = "Backend / Frappe-ERPNext Developer") -> str:
    """Reusable prompt for generating a grounded candidate summary."""
    return (
        f"Using only the tools get_profile, get_experience, get_skills, and list_projects, "
        f"summarize Pranjal Shrivastava's verified fit for '{target_role}'. "
        "Do not invent metrics, employers, or proficiency percentages."
    )


@mcp.prompt()
def project_exploration_prompt(project_slug: str = "urban-local-body-revenue-management") -> str:
    """Reusable prompt for exploring a specific published case study."""
    return (
        f"Call get_project_details with slug='{project_slug}' and explain the problem statement, "
        "architecture, and technical trade-offs strictly from the returned record."
    )


def main() -> None:
    mcp.run(transport="streamable-http")


if __name__ == "__main__":
    main()
