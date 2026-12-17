import asyncio
import json

import httpx
import pytest

from app.core.config import Settings
from app.providers.openrouter import INTERRUPTED, OPENROUTER_URL
from app.providers.router import ChatRouter

TOKEN = 'data: {"choices":[{"delta":{"content":"hello"}}]}\n\n'
SUCCESS = ": heartbeat\n\n" + TOKEN + "data: [DONE]\n\n"


def config(keys="first, second,first, ,third"):
    return Settings(
        _env_file=None, OPENROUTER_API_KEYS=keys, OPENROUTER_MODEL="openrouter/free", AI_API_KEY=""
    )


async def reply(provider):
    return "".join([token.text async for token in provider.stream("system", "test")])


async def test_concurrent_turns_and_secret_handling():
    seen = []

    async def handler(req):
        assert str(req.url) == OPENROUTER_URL
        assert json.loads(req.content)["model"] == "openrouter/free"
        seen.append(req.headers["authorization"])
        await asyncio.sleep(0)
        return httpx.Response(200, text=SUCCESS)

    settings = config()
    assert "first" not in repr(settings)
    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        provider = ChatRouter(settings, client)
        assert await asyncio.gather(*(reply(provider) for _ in range(6))) == ["hello"] * 6
    assert seen == ["Bearer first", "Bearer second", "Bearer third"] * 2


@pytest.mark.parametrize("status", [401, 429, 503])
async def test_failover_skips_cooling_key(status):
    seen = []

    def handler(req):
        seen.append(req.headers["authorization"])
        if len(seen) == 1:
            return httpx.Response(status, headers={"Retry-After": "15"})
        return httpx.Response(200, text=SUCCESS)

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        provider = ChatRouter(config("first,second"), client)
        assert await reply(provider) == "hello"
        assert await reply(provider) == "hello"
    assert seen == ["Bearer first", "Bearer second", "Bearer second"]


@pytest.mark.parametrize("status", [400])
async def test_non_retryable_errors(status):
    seen = []

    def handler(req):
        seen.append(req)
        return httpx.Response(status)

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        assert await reply(ChatRouter(config(), client)) == ""
    assert len(seen) == 1


async def test_partial_response_is_never_replayed():
    seen = []

    def handler(req):
        seen.append(req)
        return httpx.Response(200, text=TOKEN + 'data: {"error":{"code":503}}\n\n')

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        assert await reply(ChatRouter(multi_config(), client)) == "hello" + INTERRUPTED
    assert len(seen) == 1


async def test_no_keys_and_bounded_retries():
    seen = []

    def handler(req):
        seen.append(req)
        raise httpx.ConnectTimeout("timeout")

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        assert await reply(ChatRouter(config(""), client)) == ""
        assert not seen
        assert await reply(ChatRouter(config("a,b,c,d"), client)) == ""
    assert len(seen) == 4


async def test_legacy_provider():
    def handler(req):
        assert req.headers["authorization"] == "Bearer legacy"
        assert req.url.host == "legacy.example"
        return httpx.Response(200, text=SUCCESS)

    settings = config("")
    settings.AI_API_KEY = "legacy"
    settings.AI_BASE_URL = "https://legacy.example/v1"
    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        assert await reply(ChatRouter(settings, client)) == "hello"


def multi_config():
    return Settings(
        _env_file=None,
        OPENROUTER_API_KEYS="one,two",
        AI_API_KEY="embedding-only",
        AI_FALLBACK_PROVIDERS=[
            {
                "name": "backup",
                "base_url": "https://backup.example/v1/",
                "model": "other",
                "keys": ["three", "four"],
            },
            {
                "name": "last",
                "base_url": "https://last.example/v1",
                "model": "final",
                "keys": ["five"],
            },
        ],
    )


@pytest.mark.parametrize("success_at", [1, 4, 5, None])
async def test_ordered_failover(success_at):
    seen = []

    def handler(req):
        seen.append((req.url.host, req.headers["authorization"], json.loads(req.content)["model"]))
        if len(seen) == success_at:
            return httpx.Response(200, text=SUCCESS)
        return httpx.Response(401)

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        router = ChatRouter(multi_config(), client)
        tokens = [token async for token in router.stream("system", "test")]
        assert (
            seen
            == [
                ("openrouter.ai", "Bearer one", "liquid/lfm-3-1.7b:free"),
                ("openrouter.ai", "Bearer two", "liquid/lfm-3-1.7b:free"),
                ("backup.example", "Bearer three", "other"),
                ("backup.example", "Bearer four", "other"),
                ("last.example", "Bearer five", "final"),
            ][:success_at]
        )
        if success_at:
            assert tokens[0].provider == seen[-1][0].split(".")[0]
            assert tokens[0].model == seen[-1][2]
        else:
            assert not tokens
            assert await reply(router) == ""
            assert len(seen) == 5


@pytest.mark.parametrize("status", [429, 402])
async def test_daily_limit_rotates_and_cools_down_25h_to_nvidia(status):
    seen = []

    def handler(req):
        seen.append((req.url.host, req.headers["authorization"]))
        if req.url.host == "openrouter.ai":
            return httpx.Response(status)
        if req.headers["authorization"] == "Bearer nv-1":
            return httpx.Response(status)
        return httpx.Response(200, text=SUCCESS)

    settings = Settings(
        _env_file=None,
        OPENROUTER_API_KEYS="or-1,or-2",
        NVIDIA_API_KEYS="nv-1,nv-2",
        AI_API_KEY="",
    )
    assert settings.AI_KEY_COOLDOWN_SECONDS == 25 * 3600

    async with httpx.AsyncClient(transport=httpx.MockTransport(handler)) as client:
        router = ChatRouter(settings, client)
        tokens = [token async for token in router.stream("system", "test")]
        assert "".join(t.text for t in tokens) == "hello"
        assert tokens[0].provider == "nvidia"
        # Next request skips cooled OpenRouter keys and cooled nv-1, going straight to nv-2
        tokens2 = [token async for token in router.stream("system", "test")]
        assert "".join(t.text for t in tokens2) == "hello"

    assert seen == [
        ("openrouter.ai", "Bearer or-1"),
        ("openrouter.ai", "Bearer or-2"),
        ("integrate.api.nvidia.com", "Bearer nv-1"),
        ("integrate.api.nvidia.com", "Bearer nv-2"),
        ("integrate.api.nvidia.com", "Bearer nv-2"),
    ]
