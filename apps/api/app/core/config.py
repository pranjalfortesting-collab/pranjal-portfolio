from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    ENVIRONMENT: str = "development"
    APP_NAME: str = "Pranjal Shrivastava Portfolio API"
    API_V1_PREFIX: str = "/api/v1"

    FRONTEND_URL: str = "http://localhost:3000"
    BACKEND_URL: str = "http://localhost:8000"
    ALLOWED_ORIGINS: str = (
        "http://localhost:3000,"
        "http://127.0.0.1:3000,"
        "https://pranjalshrivastava.in,"
        "https://www.pranjalshrivastava.in"
    )

    DATABASE_URL: str = "sqlite+aiosqlite:///./portfolio_dev.db"

    JWT_SECRET_KEY: str = "dev-only-secret-change-in-production-64-chars-minimum-key"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120
    ADMIN_EMAIL: str = "admin@pranjalshrivastava.in"
    ADMIN_PASSWORD: str = "dev-admin-password-change-me"

    AI_PROVIDER: str = "openai_compatible"
    AI_API_KEY: str = ""
    AI_BASE_URL: str = "https://api.openai.com/v1"
    AI_CHAT_MODEL: str = "gpt-4o-mini"
    AI_EMBEDDING_MODEL: str = "text-embedding-3-small"
    AI_DAILY_TOKEN_LIMIT: int = 100_000
    AI_RATE_LIMIT_PER_MINUTE: int = 15

    GITHUB_USERNAME: str = ""
    GITHUB_TOKEN: str = ""
    CONTACT_EMAIL: str = "hello@pranjalshrivastava.in"

    @property
    def cors_origins(self) -> List[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]

    @property
    def is_postgres(self) -> bool:
        return self.DATABASE_URL.startswith("postgresql")


@lru_cache
def get_settings() -> Settings:
    return Settings()
