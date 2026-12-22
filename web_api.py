"""Локальний FastAPI-інтерфейс; усі серверні оцінки проходять через MCP."""
import asyncio
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field, field_validator
from starlette.middleware.trustedhost import TrustedHostMiddleware

from agent import AgentError, agent_report, discover, invoke
from functions import EvaluationError
from groq_provider import GroqProvider, ProviderError
from mcp_client import ROOT, connect
from schemas import ConfigID

CONFIGS = ("BASELINE", "LLM", "RAG", "KG_LLM")
WEB = Path(__file__).resolve().parent / "web"

class ChatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    question: str = Field(min_length=1, max_length=1500)
    confirm_synthetic: bool = Field(strict=True)

    @field_validator("question")
    @classmethod
    def clean_question(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Введіть запит.")
        return value

def trace_collector():
    events = []
    def emit(event, data):
        # The structured output is returned once separately.
        if event in {"MCP tools/list", "MCP tools/call", "Groq selected tool"}:
            events.append({"event": event, "data": data})
    return events, emit

def create_app(provider_factory=GroqProvider.from_env):
    app = FastAPI(title="AI Evaluation MCP · Web", version="2.0.0", docs_url=None,
                  redoc_url=None, openapi_url=None)
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1", "testserver"])
    app.mount("/assets", StaticFiles(directory=WEB), name="assets")

    @app.middleware("http")
    async def protect_local(request: Request, call_next):
        # Only same-origin browser POSTs; JSON required by the chat route.
        if request.method == "POST":
            origin = request.headers.get("origin")
            if origin is not None and origin != f"{request.url.scheme}://{request.url.netloc}":
                from fastapi.responses import JSONResponse
                return JSONResponse({"detail": "Запит з іншого сайту відхилено."}, status_code=403)
        response = await call_next(request)
        response.headers["Cache-Control"] = "no-store"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'"
        )
        return response

    @app.get("/", include_in_schema=False)
    async def home():
        return FileResponse(WEB / "index.html")

    @app.get("/api/status")
    async def status():
        load_dotenv(ROOT / ".env", override=False)
        return {"web_version": "2.0.0", "groq_configured": bool(os.getenv("GROQ_API_KEY", "").strip()),
                "model": os.getenv("GROQ_MODEL", "openai/gpt-oss-120b").strip(),
                "synthetic_only": True}

    @app.get("/api/dashboard")
    async def dashboard():
        events, emit = trace_collector()
        try:
            async with asyncio.timeout(40), connect() as session:
                await discover(session, emit)
                items = [await invoke(session, "calculate_efficiency", {"configuration": c}, emit)
                         for c in CONFIGS]
            return {"configurations": items, "trace": events, "synthetic": True}
        except (AgentError, EvaluationError, OSError, TimeoutError, ExceptionGroup):
            raise HTTPException(503, "MCP недоступний або дані некоректні. Перевірте probe.py.") from None

    @app.get("/api/compare")
    async def compare(candidate: ConfigID, reference: ConfigID):
        if candidate == reference:
            raise HTTPException(422, "Оберіть дві різні конфігурації.")
        events, emit = trace_collector()
        try:
            async with asyncio.timeout(40), connect() as session:
                await discover(session, emit)
                result = await invoke(session, "compare_configurations",
                                      {"candidate": candidate, "reference": reference}, emit)
            return {"result": result, "trace": events, "synthetic": True, "mode": "direct"}
        except (AgentError, EvaluationError, OSError, TimeoutError, ExceptionGroup):
            raise HTTPException(503, "Не вдалося виконати MCP-порівняння.") from None

    @app.post("/api/chat")
    async def chat(body: ChatRequest):
        if not body.confirm_synthetic:
            raise HTTPException(400, "Потрібне підтвердження передавання лише синтетичного запиту до Groq.")
        events, emit = trace_collector()
        try:
            provider = provider_factory()
            report = await agent_report(body.question, provider, "groq", emit)
            return {**report, "trace": events, "synthetic": True, "mode": "groq"}
        except ProviderError as exc:
            raise HTTPException(502, str(exc)) from None
        except AgentError as exc:
            raise HTTPException(422, str(exc)) from None
        except (EvaluationError, OSError, TimeoutError, ExceptionGroup):
            raise HTTPException(503, "Groq або MCP недоступний. Перевірте локальне середовище.") from None

    return app

app = create_app()
