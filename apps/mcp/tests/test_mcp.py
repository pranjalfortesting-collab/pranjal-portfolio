from unittest.mock import AsyncMock, patch

import pytest

from src.server import (
    candidate_summary_prompt,
    get_availability,
    get_contact_info,
    get_private_recruiter_brief,
    get_profile,
    mcp,
    project_exploration_prompt,
)


@pytest.mark.asyncio
async def test_mcp_tool_and_resource_registration():
    tools = await mcp.list_tools()
    tool_names = {t.name for t in tools}
    expected = {
        "get_profile",
        "get_skills",
        "get_experience",
        "list_projects",
        "get_project_details",
        "search_portfolio",
        "get_resume",
        "match_job_description",
        "get_contact_info",
        "get_availability",
        "get_github_projects",
    }
    assert expected.issubset(tool_names)

    resources = await mcp.list_resources()
    resource_uris = {str(r.uri) for r in resources}
    assert "portfolio://profile" in resource_uris
    assert "portfolio://resume" in resource_uris

    prompts = await mcp.list_prompts()
    prompt_names = {p.name for p in prompts}
    assert {"candidate_summary_prompt", "project_exploration_prompt"}.issubset(prompt_names)


@pytest.mark.asyncio
async def test_mcp_tools_with_mocked_backend():
    sample_profile = {
        "name": "Pranjal Shrivastava",
        "email": "hello@pranjalshrivastava.in",
        "location": "India · Remote friendly",
        "availability_status": "Available for the right opportunity",
        "availability_note": "Open to backend / Frappe-ERPNext roles",
        "github_url": "https://github.com/",
        "linkedin_url": "https://www.linkedin.com/",
        "youtube_url": "",
        "calendar_url": "",
    }
    with patch("src.server._api_get", new=AsyncMock(return_value=sample_profile)):
        prof = await get_profile()
        assert prof["name"] == "Pranjal Shrivastava"

        contact = await get_contact_info()
        assert contact["email"] == "hello@pranjalshrivastava.in"

        avail = await get_availability()
        assert "Available" in avail["availability_status"]


@pytest.mark.asyncio
async def test_private_tool_blocks_unauthenticated():
    with pytest.raises(ValueError, match="disabled|Unauthorized"):
        await get_private_recruiter_brief(bearer_token="wrong-token-123")


def test_prompts_return_grounded_instructions():
    p1 = candidate_summary_prompt("Python Backend Engineer")
    assert "Python Backend Engineer" in p1
    p2 = project_exploration_prompt("trade-license-management")
    assert "trade-license-management" in p2
