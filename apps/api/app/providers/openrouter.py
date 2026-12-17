"""Chat Completions transport for OpenRouter and compatible providers."""

import json
from collections.abc import AsyncIterator
from datetime import UTC, datetime
from email.utils import parsedate_to_datetime

import httpx
from pydantic import SecretStr

from app.providers.key_pool import KeyPool

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
INTERRUPTED = "\n\n[Response interrupted. Please try again.]"


def retry_seconds(value: str | None, default: float = 25 * 3600) -> float:
    if value and value.isdecimal():
        return max(1, int(value))
    if value:
        try:
            return max(1, (parsedate_to_datetime(value) - datetime.now(UTC)).total_seconds())
        except (TypeError, ValueError, OverflowError):
            pass
    return default


class ChatProvider:
    def __init__(
        self,
        client: httpx.AsyncClient,
        name: str,
        model: str,
        url: str,
        keys: list[SecretStr],
        cooldown_seconds: float = 25 * 3600,
        max_tokens: int = 200,
        pool: KeyPool | None = None,
    ):
        self.client = client
        self.name = name
        self.model = model
        self.url = url
        self.cooldown_seconds = cooldown_seconds
        self.max_tokens = max_tokens
        self.pool = pool or KeyPool(keys)

    async def stream(
        self, system: str, prompt: str, max_tokens: int | None = None
    ) -> AsyncIterator[str]:
        """Retry only before the first token. An empty stream requests local fallback."""
        body = {
            "model": self.model,
            "stream": True,
            "max_tokens": max_tokens or self.max_tokens,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": prompt},
            ],
        }
        attempted: set[int] = set()
        emitted = False
        while True:
            selection = self.pool.take(attempted)
            if selection is None:
                return
            index, key = selection
            attempted.add(index)
            headers = {"Authorization": f"Bearer {key.get_secret_value()}"}
            try:
                async with self.client.stream(
                    "POST", self.url, headers=headers, json=body
                ) as response:
                    status = response.status_code
                    if status in (401, 402, 403):
                        self.pool.pause(index, self.cooldown_seconds)
                        continue
                    if status == 429:
                        self.pool.pause(
                            index,
                            retry_seconds(response.headers.get("retry-after"), self.cooldown_seconds),
                        )
                        continue
                    if status >= 500 or status == 408:
                        self.pool.pause(index, 10)
                        continue
                    if status != 200:
                        return  # Skip remaining keys for this provider.
                    async for line in response.aiter_lines():
                        if not line.startswith("data:"):
                            continue
                        data = line[5:].strip()
                        if data == "[DONE]":
                            break
                        event = json.loads(data)
                        if "error" in event:
                            if emitted:
                                yield INTERRUPTED
                                return
                            code = event["error"].get("code")
                            if code in (401, 402, 403, 429):
                                self.pool.pause(index, self.cooldown_seconds)
                            elif code not in (408, 500, 502, 503, 504):
                                return
                            break
                        choices = event.get("choices")
                        if not choices:
                            continue
                        text = choices[0].get("delta", {}).get("content")
                        if isinstance(text, str) and text:
                            emitted = True
                            yield text
                    if emitted:
                        return
            except (TimeoutError, httpx.HTTPError, ValueError, TypeError, AttributeError, KeyError):
                if emitted:
                    yield INTERRUPTED
                    return
            self.pool.pause(index, 10)
