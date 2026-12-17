"""Process-local round robin. No keys are persisted or logged here."""

import time
from threading import Lock

from pydantic import SecretStr


class KeyPool:
    def __init__(self, keys: list[SecretStr]):
        self._keys = tuple(dict.fromkeys(keys))
        self._available_at = [0.0] * len(self._keys)
        self._cursor = 0
        self._lock = Lock()

    def take(self, attempted: set[int]) -> tuple[int, SecretStr] | None:
        """Reserve a turn atomically, without holding the lock during HTTP calls."""
        with self._lock:
            for _ in self._keys:
                index = self._cursor
                self._cursor = (index + 1) % len(self._keys)
                if index not in attempted and self._available_at[index] <= time.monotonic():
                    return index, self._keys[index]
        return None

    def pause(self, index: int, seconds: float) -> None:
        with self._lock:
            self._available_at[index] = max(self._available_at[index], time.monotonic() + seconds)
