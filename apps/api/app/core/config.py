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
        env_file=("../../.env.local", ".env"),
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
    OPENROUTER_MODEL: str = Field("liquid/lfm-3-1.7b:free", min_length=1, max_length=120)
    OPENROUTER_MODELS: str = ""

    NVIDIA_API_KEYS: SecretStr = SecretStr("")
    NVIDIA_MODEL: str = Field("meta/llama-3.2-3b-instruct", min_length=1, max_length=120)
    NVIDIA_BASE_URL: str = "https://integrate.api.nvidia.com/v1/chat/completions"

    # Wait 25 hours (90,000s) before retrying a key that hit its daily limit
    AI_KEY_COOLDOWN_SECONDS: int = 25 * 3600

    @staticmethod
    def _split_keys(secret: SecretStr) -> list[SecretStr]:
        return [
            SecretStr(key.strip())
            for key in secret.get_secret_value().split(",")
            if key.strip() and not key.strip().startswith("REPLACE_")
        ]

    @property
    def openrouter_models(self) -> list[str]:
        models = [m.strip() for m in self.OPENROUTER_MODELS.split(",") if m.strip()]
        if self.OPENROUTER_MODEL not in models:
            models.insert(0, self.OPENROUTER_MODEL)
        return models

    @property
    def openrouter_keys(self) -> list[SecretStr]:
        return self._split_keys(self.OPENROUTER_API_KEYS)

    @property
    def nvidia_keys(self) -> list[SecretStr]:
        return self._split_keys(self.NVIDIA_API_KEYS)

    AI_FALLBACK_PROVIDERS: list[BackupProvider] = Field(default_factory=list, repr=False)
    AI_PROVIDER: str = "openai_compatible"
    AI_API_KEY: str = Field("", repr=False)
    AI_BASE_URL: str = "https://api.openai.com/v1"
    AI_CHAT_MODEL: str = "gpt-4o-mini"
    AI_EMBEDDING_MODEL: str = "text-embedding-3-small"
    AI_DAILY_TOKEN_LIMIT: int = 100_000
    AI_RATE_LIMIT_PER_MINUTE: int = 20
    AI_RATE_LIMIT_PER_DAY: int = 200
    AI_MAX_OUTPUT_TOKENS: int = 400

    # Strict limits for normal visitors (non-admin) so one user cannot exhaust tokens
    AI_GUEST_RATE_LIMIT_PER_MINUTE: int = 5
    AI_GUEST_RATE_LIMIT_PER_DAY: int = 10
    AI_GUEST_MAX_OUTPUT_TOKENS: int = 120
    AI_GUEST_MAX_INPUT_CHARS: int = 400

    GITHUB_USERNAME: str = ""
    GITHUB_TOKEN: str = ""
    CONTACT_EMAIL: str = "pranjal.shrivastava.dev@gmail.com"

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]

    @property
    def is_postgres(self) -> bool:
        return self.DATABASE_URL.startswith("postgres")


@lru_cache
def get_settings() -> Settings:
    return Settings()
