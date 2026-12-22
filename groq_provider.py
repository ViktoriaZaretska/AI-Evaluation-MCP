"""Groq Chat Completions adapter; no secret or raw remote error is printed."""
import os
import httpx
from dotenv import load_dotenv
from mcp_client import ROOT

API_URL = "https://api.groq.com/openai/v1/chat/completions"

class ProviderError(RuntimeError):
    pass

class GroqProvider:
    def __init__(self, api_key: str, model: str, transport=None):
        if not api_key or not model:
            raise ProviderError("Вкажіть GROQ_API_KEY та GROQ_MODEL у локальному .env.")
        self.api_key, self.model, self.transport = api_key, model, transport

    @classmethod
    def from_env(cls):
        load_dotenv(ROOT / ".env", override=False)
        return cls(os.getenv("GROQ_API_KEY", "").strip(),
                   os.getenv("GROQ_MODEL", "openai/gpt-oss-120b").strip())

    async def complete(self, messages, tools=None):
        payload = {"model": self.model, "messages": messages, "stream": False}
        if tools:
            payload.update(tools=tools, tool_choice="auto")
        try:
            async with httpx.AsyncClient(timeout=45.0, transport=self.transport,
                    follow_redirects=False) as client:
                res = await client.post(API_URL, json=payload,
                    headers={"Authorization": f"Bearer {self.api_key}"})
            res.raise_for_status()
        except httpx.TimeoutException:
            raise ProviderError("Groq: перевищено час очікування.") from None
        except httpx.HTTPStatusError as exc:
            status = exc.response.status_code
            hint = {401: "перевірте ключ", 403: "перевірте дозвіл моделі",
                    404: "перевірте назву моделі", 429: "перевірте ліміт запитів",
                    400: "перевірте підтримку tool calling моделлю"}.get(status, "спробуйте пізніше")
            raise ProviderError(f"Groq HTTP {status}: {hint}.") from None
        except httpx.RequestError:
            raise ProviderError("Не вдалося підключитися до Groq.") from None
        try:
            msg = res.json()["choices"][0]["message"]
            if not isinstance(msg, dict):
                raise ValueError
            return msg
        except (ValueError, KeyError, IndexError, TypeError):
            raise ProviderError("Groq повернув некоректну структуру відповіді.") from None
