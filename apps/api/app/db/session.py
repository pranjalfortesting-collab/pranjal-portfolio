from collections.abc import AsyncGenerator
from typing import Any
from urllib.parse import parse_qs, urlencode, urlparse, urlunparse

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import get_settings


def prepare_async_db_url(raw_url: str) -> tuple[str, dict[str, Any]]:
    """Normalize Postgres/Neon URLs for SQLAlchemy + asyncpg and return connect_args."""
    if raw_url.startswith("sqlite"):
        return raw_url, {"check_same_thread": False}

    url = raw_url
    if url.startswith("postgres://"):
        url = "postgresql+asyncpg://" + url[len("postgres://") :]
    elif url.startswith("postgresql://"):
        url = "postgresql+asyncpg://" + url[len("postgresql://") :]

    parsed = urlparse(url)
    query = parse_qs(parsed.query, keep_blank_values=True)
    sslmode = (query.pop("sslmode", [""])[0] or "").lower()
    query.pop("channel_binding", None)

    clean_query = urlencode([(k, v) for k, vals in query.items() for v in vals])
    clean_url = urlunparse(parsed._replace(query=clean_query))

    connect_args: dict[str, Any] = {}
    if sslmode in ("require", "verify-ca", "verify-full") or (
        parsed.hostname and "neon.tech" in parsed.hostname
    ):
        connect_args["ssl"] = True

    return clean_url, connect_args


settings = get_settings()
db_url, connect_args = prepare_async_db_url(settings.DATABASE_URL)

engine = create_async_engine(
    db_url,
    echo=False,
    pool_pre_ping=True,
    connect_args=connect_args,
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        yield session
