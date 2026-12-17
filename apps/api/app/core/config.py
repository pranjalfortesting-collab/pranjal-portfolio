from functools import lru_cache

from pydantic import BaseModel, Field, HttpUrl, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class BackupProvider(BaseModel):
    name: str = Field(pattern=r"^[a-zA-Z0-9_-]{1,60}$")
    base_url: HttpUrl
    model: str = Field(min_length=1, max_length=120)
    keys: list[SecretStr] = Field(min_length=1, repr=False)

    @field_validator("base_url")
    @classmethod
    def validate_url(cls, url: HttpUrl) -> HttpUrl:
        if url.scheme != "https" or url.username or url.password or url.query or url.fragment:
            raise ValueError("Use an HTTPS API base URL without credentials, query or fragment")
        return url

    @field_validator("keys")
    @classmethod
    def validate_keys(cls, keys: list[SecretStr]) -> list[SecretStr]:
        if any(not key.get_secret_value().strip() for key in keys):
            raise ValueError("Backup keys cannot be blank")
        return [SecretStr(key.get_secret_value().strip()) for key in keys]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        hide_input_in_errors=True,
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

    OPENROUTER_API_KEYS: SecretStr = SecretStr("")
    OPENROUTER_MODEL: str = Field("openrouter/free", min_length=1, max_length=120)

    @property
    def openrouter_keys(self) -> list[SecretStr]:
        raw = self.OPENROUTER_API_KEYS.get_secret_value()
        return [SecretStr(key.strip()) for key in raw.split(",") if key.strip()]

    AI_FALLBACK_PROVIDERS: list[BackupProvider] = Field(default_factory=list, repr=False)
    AI_PROVIDER: str = "openai_compatible"
    AI_API_KEY: str = Field("", repr=False)
    AI_BASE_URL: str = "https://api.openai.com/v1"
    AI_CHAT_MODEL: str = "gpt-4o-mini"
    AI_EMBEDDING_MODEL: str = "text-embedding-3-small"
    AI_DAILY_TOKEN_LIMIT: int = 100_000
    AI_RATE_LIMIT_PER_MINUTE: int = 15

    GITHUB_USERNAME: str = ""
    GITHUB_TOKEN: str = ""
    CONTACT_EMAIL: str = "pranjal.shrivastava.dev@gmail.com"

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]

    @property
    def is_postgres(self) -> bool:
        return self.DATABASE_URL.startswith("postgresql")


@lru_cache
def get_settings() -> Settings:
    return Settings()
