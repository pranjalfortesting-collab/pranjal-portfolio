"""Select providers in order. Each provider manages its own credentials."""

from collections.abc import AsyncIterator
from dataclasses import dataclass

import httpx
from pydantic import SecretStr

from app.core.config import Settings
from app.providers.key_pool import KeyPool
from app.providers.openrouter import OPENROUTER_URL, ChatProvider


@dataclass(frozen=True)
class ChatToken:
    text: str
    provider: str
    model: str


class ChatRouter:
    def __init__(self, settings: Settings, client: httpx.AsyncClient):
        self.providers: list[ChatProvider] = []
        cooldown = settings.AI_KEY_COOLDOWN_SECONDS
        max_tokens = settings.AI_MAX_OUTPUT_TOKENS

        if keys := settings.openrouter_keys:
            shared_or_pool = KeyPool(keys)
            for model in settings.openrouter_models:
                self.providers.append(
                    ChatProvider(
                        client,
                        "openrouter",
                        model,
                        OPENROUTER_URL,
                        keys,
                        cooldown_seconds=cooldown,
                        max_tokens=max_tokens,
                        pool=shared_or_pool,
                    )
                )
        if nvidia_keys := settings.nvidia_keys:
            self.providers.append(
                ChatProvider(
                    client,
                    "nvidia",
                    settings.NVIDIA_MODEL,
                    settings.NVIDIA_BASE_URL,
                    nvidia_keys,
                    cooldown_seconds=cooldown,
                    max_tokens=max_tokens,
                )
            )
        if not self.providers and settings.AI_API_KEY:
            self.providers.append(
                ChatProvider(
                    client,
                    settings.AI_PROVIDER,
                    settings.AI_CHAT_MODEL,
                    settings.AI_BASE_URL.rstrip("/") + "/chat/completions",
                    [SecretStr(settings.AI_API_KEY)],
                    cooldown_seconds=cooldown,
                    max_tokens=max_tokens,
                )
            )

        for backup in settings.AI_FALLBACK_PROVIDERS:
            url = str(backup.base_url).rstrip("/") + "/chat/completions"
            self.providers.append(
                ChatProvider(
                    client,
                    backup.name,
                    backup.model,
                    url,
                    backup.keys,
                    cooldown_seconds=cooldown,
                    max_tokens=max_tokens,
                )
            )

    async def stream(
        self, system: str, prompt: str, max_tokens: int | None = None
    ) -> AsyncIterator[ChatToken]:
        for provider in self.providers:
            started = False
            async for text in provider.stream(system, prompt, max_tokens=max_tokens):
                started = True
                yield ChatToken(text, provider.name, provider.model)
            if started:
                return
