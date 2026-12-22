"""Перевірка actual MCP: discovery, валідний, невалідний та повторний виклик."""
import asyncio
import json
from mcp_client import connect, ALLOWED, ROOT

async def run():
    spec = json.loads((ROOT / "expected.json").read_text(encoding="utf-8"))
    async with asyncio.timeout(40), connect() as session:
        catalogue = await session.list_tools()
        assert {t.name for t in catalogue.tools} == ALLOWED
        print("PASS tools/list:", ", ".join(sorted(ALLOWED)))
        for check in spec["checks"]:
            for args, invalid in [(check["args"], False), (check["invalid"], True), (check["args"], False)]:
                result = await session.call_tool(check["tool"], args)
                assert result.isError == invalid, (check["tool"], invalid, result)
                if not invalid:
                    assert isinstance(result.structuredContent, dict)
                    for key, expected in check["expected"].items():
                        assert result.structuredContent[key] == expected, (key, result.structuredContent[key], expected)
            print("PASS", check["tool"], "valid / invalid / recovery")
    print("PASS: 3 реальні MCP-інструменти, 9 викликів; без Groq.")

if __name__ == "__main__":
    asyncio.run(run())
