# Deployment Guide — pranjalshrivastava.in

## Architecture Overview
- **Frontend (`apps/web`)**: Vercel (`pranjalshrivastava.in`, `www.pranjalshrivastava.in`)
- **Backend API (`apps/api`)**: Render Web Service (`api.pranjalshrivastava.in`)
- **MCP Server (`apps/mcp`)**: Render Web Service (`mcp.pranjalshrivastava.in` or `/mcp` service)
- **Database**: Supabase PostgreSQL with `pgvector` extension enabled

## 1. Supabase PostgreSQL Setup (Free Tier Compatible)
1. Create a Supabase project.
2. In SQL Editor, run:
   ```sql
   CREATE EXTENSION IF NOT EXISTS vector;
   ```
3. Copy the async connection string:
   `postgresql+asyncpg://postgres:<PASSWORD>@db.<PROJECT_REF>.supabase.co:5432/postgres`
4. Run Alembic migrations from `apps/api`:
   ```bash
   DATABASE_URL="postgresql+asyncpg://..." alembic upgrade head
   ```

## 2. Render Backend (`apps/api`) & MCP (`apps/mcp`)
- Create a Render Web Service pointing to `apps/api` using `apps/api/Dockerfile`.
- Set environment variables:
  - `ENVIRONMENT=production`
  - `DATABASE_URL=<Supabase asyncpg URL>`
  - `JWT_SECRET_KEY=<64-char random secret>`
  - `ADMIN_EMAIL`, `ADMIN_PASSWORD`
  - `ALLOWED_ORIGINS=https://pranjalshrivastava.in,https://www.pranjalshrivastava.in`
  - Optional: `AI_API_KEY`, `AI_BASE_URL`, `AI_CHAT_MODEL` (if omitted, deterministic fallback is active).
- Attach custom domain `api.pranjalshrivastava.in` in Render.
- Create a second Render Web Service for `apps/mcp` with `MCP_API_BASE_URL=https://api.pranjalshrivastava.in/api/v1`.

## 3. Vercel Frontend (`apps/web`)
- Import repository in Vercel with Root Directory = `apps/web`.
- Set Environment Variables:
  - `NEXT_PUBLIC_API_URL=https://api.pranjalshrivastava.in/api/v1`
  - `NEXT_PUBLIC_SITE_URL=https://pranjalshrivastava.in`
- Attach domains `pranjalshrivastava.in` and `www.pranjalshrivastava.in` in Vercel.

## 4. GoDaddy DNS Configuration
Configure DNS records in GoDaddy using the exact values provided by Vercel and Render:
- **Apex (`@`)**: `A` record pointing to Vercel's provided IP (e.g. `76.76.21.21`).
- **`www`**: `CNAME` record pointing to Vercel's provided target (e.g. `cname.vercel-dns.com`).
- **`api`**: `CNAME` record pointing to your Render service hostname (e.g. `<service>.onrender.com`).

## 5. Free-Tier Limitations
- Render free-tier web services sleep after 15 minutes of inactivity (first request has ~30–50s cold start).
- Supabase free tier pauses inactive projects after 7 days without traffic.
- Without `AI_API_KEY`, Ask Pranjal uses deterministic verified-knowledge retrieval (zero external cost).
