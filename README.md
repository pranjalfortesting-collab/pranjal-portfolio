# Pranjal Shrivastava — AI-Powered Interactive Developer Portfolio

Monorepo for `pranjalshrivastava.in`, built with Next.js App Router, Three.js / React Three Fiber, GSAP, Lenis, FastAPI, SQLAlchemy, Alembic, PostgreSQL/pgvector, and a Streamable HTTP MCP Server.

## Repository Structure
- `apps/web`: Next.js 15 + TypeScript + Tailwind CSS + Three.js/R3F + Playwright
- `apps/api`: FastAPI + SQLAlchemy 2.0 Async + Alembic + RAG/SSE + Pytest
- `apps/mcp`: Official Python MCP SDK (`FastMCP`) over Streamable HTTP + Pytest
- `docs/`: Deployment (`deployment.md`) & MCP client config (`mcp-client-config.md`)
- `infra/`: Postgres `pgvector` init script

## Quick Start (Local)

[FastAPI structure and OpenRouter key setup](apps/api/README.md)

1. Copy `.env.example` to `.env` and adjust values if needed (works with zero paid AI keys).
2. **Backend (`apps/api`)**:
   ```bash
   cd apps/api
   .venv/bin/uvicorn app.main:app --reload --port 8000
   ```
3. **MCP Server (`apps/mcp`)**:
   ```bash
   cd apps/mcp
   .venv/bin/python -m src.server
   ```
4. **Frontend (`apps/web`)**:
   ```bash
   cd apps/web
   npm run dev
   ```

## Running Tests
- Backend: `cd apps/api && .venv/bin/pytest -v`
- MCP: `cd apps/mcp && .venv/bin/pytest -v`
- Frontend: `cd apps/web && npm run typecheck && npm run lint && npm run build`
- E2E (Playwright): `cd apps/web && npm run test:e2e`
