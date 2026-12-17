"""Never use local provider secrets or the portfolio database in tests."""

import os

os.environ["OPENROUTER_API_KEYS"] = ""
os.environ["AI_API_KEY"] = ""
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///:memory:"
os.environ["AI_FALLBACK_PROVIDERS"] = "[]"
