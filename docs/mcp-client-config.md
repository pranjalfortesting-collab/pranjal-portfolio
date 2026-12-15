# MCP Client Configuration (`apps/mcp`)

## Streamable HTTP Endpoint
- Local: `http://localhost:8001/mcp`
- Production: `https://mcp.pranjalshrivastava.in/mcp`

## Example Client Config
```json
{
  "mcpServers": {
    "pranjal-portfolio": {
      "type": "streamable-http",
      "url": "http://localhost:8001/mcp"
    }
  }
}
```

## Public Read-Only Tools
- `get_profile`, `get_skills`, `get_experience`, `list_projects`, `get_project_details`, `search_portfolio`, `get_resume`, `match_job_description`, `get_contact_info`, `get_availability`, `get_github_projects`
- Optional authenticated tool: `get_private_recruiter_brief` (requires `MCP_PRIVATE_TOKEN`).
