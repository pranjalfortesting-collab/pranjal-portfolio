"""Select providers in order. Each provider manages its own credentials."""

from collections.abc import AsyncIterator
from dataclasses import dataclass

import httpx
from pydantic import SecretStr

from app.core.config import Settings
from app.providers.openrouter import OPENROUTER_URL, ChatProvider


@dataclass(frozen=True)
class ChatToken:
    text: str
    provider: str
    model: str


class ChatRouter:
    def __init__(self, settings: Settings, client: httpx.AsyncClient):
        self.providers: list[ChatProvider] = []
        if keys := settings.openrouter_keys:
            self.providers.append(
                ChatProvider(client, "openrouter", settings.OPENROUTER_MODEL, OPENROUTER_URL, keys)
            )
        elif settings.AI_API_KEY:
            self.providers.append(
                ChatProvider(
                    client,
                    settings.AI_PROVIDER,
                    settings.AI_CHAT_MODEL,
                    settings.AI_BASE_URL.rstrip("/") + "/chat/completions",
                    [SecretStr(settings.AI_API_KEY)],
                )
            )

        for backup in settings.AI_FALLBACK_PROVIDERS:
            url = str(backup.base_url).rstrip("/") + "/chat/completions"
            self.providers.append(ChatProvider(client, backup.name, backup.model, url, backup.keys))

    async def stream(self, system: str, prompt: str) -> AsyncIterator[ChatToken]:
        for provider in self.providers:
            started = False
            async for text in provider.stream(system, prompt):
                started = True
                yield ChatToken(text, provider.name, provider.model)
            if started:
                return
