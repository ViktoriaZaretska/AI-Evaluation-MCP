"""Запускає сервер окремим процесом і виконує реальні MCP-запити."""
from contextlib import asynccontextmanager
from pathlib import Path
import sys
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

ROOT = Path(__file__).resolve().parent
ALLOWED = {"get_configuration_metrics", "calculate_efficiency", "compare_configurations"}

@asynccontextmanager
async def connect():
    params = StdioServerParameters(command=sys.executable,
        args=[str(ROOT / "server.py")], cwd=str(ROOT))
    async with stdio_client(params) as (reader, writer):
        async with ClientSession(reader, writer) as session:
            await session.initialize()
            yield session
