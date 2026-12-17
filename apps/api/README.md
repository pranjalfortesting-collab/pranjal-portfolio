# Portfolio FastAPI backend

Start in `apps/api`. The website sends questions to `POST /api/v1/ai/chat`. Only FastAPI needs access to the OpenRouter keys.

## Connect OpenRouter

1. Open `.env` in this directory. For a fresh checkout copy `.env.example` to `.env` first.
2. Replace the example values below with your own keys on one line. One key works too. Keep this file private.
3. Restart the API process after changing the file. From this directory run the command below.

```dotenv
OPENROUTER_API_KEYS=first-key,second-key,third-key
OPENROUTER_MODEL=openrouter/free
```

```bash
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Check [health](http://127.0.0.1:8000/api/v1/health). The value `llm_configured` means a key is present. Test a real answer to confirm the key and model work.

```bash
curl -N http://127.0.0.1:8000/api/v1/ai/chat \
  -H 'Content-Type: application/json' \
  -d '{"message":"What did Pranjal build at Oodles?"}'
```

The final event reports `llm_stream` for a provider answer or `deterministic_fallback` for local retrieval. A real request sends the question and selected portfolio excerpts to OpenRouter. The [free model router](https://openrouter.ai/docs/guides/routing/routers/free-models-router) can choose a different model per request. Set a specific model ID for consistent routing. Paid models may incur charges.

## Add backup APIs

In `apps/api/.env`, replace `AI_FALLBACK_PROVIDERS=[]` with a single line like this. Replace the example host, model and keys before restarting FastAPI.

```dotenv
AI_FALLBACK_PROVIDERS='[{"name":"backup","base_url":"https://api.example.com/v1","model":"your-model-id","keys":["backup-key-1","backup-key-2"]}]'
```

Each backup must support streaming OpenAI-compatible Chat Completions over HTTPS. The router appends `/chat/completions` to each base URL. Add more objects inside the JSON array in priority order. Only configure providers you trust to receive the question and retrieved portfolio content. Each provider uses its own keys and may charge separately.

With two keys per API, a sequence of temporary failures looks like this.

```text
OpenRouter key 1 → OpenRouter key 2 → backup key 1 → backup key 2 → local answer
```

Each new question starts with the highest-priority provider that has an available key. A successful reply ends the search. Set the list back to `[]` to disable backups.

## Follow one request

```text
Browser
  └─ app/main.py                      FastAPI startup, shared HTTP client, route registration
      └─ app/api/v1/ai.py             Validate the request, enforce rate limits, return SSE
          └─ app/services/ai_assistant.py   Save chat, assemble prompt, check token quota
              ├─ app/services/rag.py        Retrieve published portfolio content
              └─ app/providers/router.py       Choose the API and track which model answered
                  └─ app/providers/openrouter.py   Send request, read streamed tokens
                      └─ app/providers/key_pool.py   Choose the next available key
```

The recruiter endpoint has its own router at `app/api/v1/recruiter.py` and matching logic at `app/services/recruiter.py`. Request and response types live in `app/schemas/portfolio.py`. Database tables live in `app/models/portfolio.py`.

## Rotation and failures

- Healthy requests rotate A → B → C → A. Blank and duplicate keys are skipped. The cursor and cooldowns live in memory, independently per worker.
- Before any text reaches the user, try each available key once per provider. A 401 pauses that key for five minutes. A 429 uses Retry-After or 60 seconds. Timeouts and temporary server errors pause a key for ten seconds.
- Invalid requests, insufficient credit and denied permissions skip remaining keys on that provider and move to the next configured API. Shared [OpenRouter limits](https://openrouter.ai/docs/api/reference/limits) still apply. If every attempt fails, local retrieval answers the question.
- After text starts streaming, never restart the answer on another key. The usage log records the configured model ID and provider. Token and cost fields are estimates.
- OpenRouter takes priority for chat. If the pool is empty, the previous AI_API_KEY configuration still works. Embeddings continue to use AI_API_KEY or the local algorithm. This avoids switching embedding models between documents and queries.

## Deployment and tests

Set OPENROUTER_API_KEYS and OPENROUTER_MODEL in the API service environment. For local Docker Compose the API reads the repository root .env. Do not put credentials in frontend variables or commit them.

Run `.venv/bin/python -m pytest -q` from this directory. Tests use fake credentials, mock provider responses and an in-memory database.
