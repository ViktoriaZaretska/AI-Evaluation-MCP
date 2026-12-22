import contextlib
import io
import json
import unittest
from types import SimpleNamespace
import httpx
from agent import AgentError, FixtureProvider, QUESTION, run_agent, selected
from groq_provider import GroqProvider, ProviderError

class AgentValidationTests(unittest.TestCase):
    def test_tool_validation(self):
        schema = {"type":"object","required":["configuration"],
                  "properties":{"configuration":{"enum":["RAG"]}}}
        catalogue = {"get_configuration_metrics": SimpleNamespace(inputSchema=schema)}
        def msg(name, args):
            return {"tool_calls":[{"type":"function","id":"test",
                "function":{"name":name,"arguments":args}}]}
        valid = msg("get_configuration_metrics", '{"configuration":"RAG"}')
        self.assertEqual(selected(valid,catalogue)[2], {"configuration":"RAG"})
        for message in [{}, msg("unknown",'{}'), msg("get_configuration_metrics","bad"),
                        msg("get_configuration_metrics",'{"configuration":"UNKNOWN"}'),
                        msg("get_configuration_metrics",'{"configuration":"RAG","extra":1}')]:
            with self.assertRaises(AgentError):
                selected(message,catalogue)

class AgentIntegrationTests(unittest.IsolatedAsyncioTestCase):
    async def test_fixture_real_mcp(self):
        with contextlib.redirect_stdout(io.StringIO()):
            result = await run_agent(QUESTION, FixtureProvider(), "fixture")
        self.assertEqual(result["efficiency_delta"], 24.8)

    async def test_provider_rejects_error_without_secret(self):
        provider = GroqProvider("dummy-secret", "demo", httpx.MockTransport(
            lambda request: httpx.Response(401, json={"error":"dummy-secret"})))
        with self.assertRaises(ProviderError) as err:
            await provider.complete([{"role":"user","content":"test"}])
        self.assertIn("401", str(err.exception))
        self.assertNotIn("dummy-secret", str(err.exception))

    async def test_http_mock_full_agent_flow(self):
        requests = []
        def fake(request):
            body = json.loads(request.content)
            requests.append(body)
            if len(requests) == 1:
                self.assertEqual(body["tool_choice"], "auto")
                self.assertEqual(len(body["tools"]), 3)
                message = {"tool_calls":[{"id":"call-1","type":"function","function":{
                    "name":"calculate_efficiency","arguments":'{"configuration":"RAG"}'}}]}
            else:
                self.assertNotIn("tools", body)
                tool = body["messages"][-1]
                self.assertEqual(tool["tool_call_id"],"call-1")
                self.assertEqual(json.loads(tool["content"])["efficiency_index"],88.4)
                message = {"content":"Контрольна відповідь HTTP mock."}
            return httpx.Response(200, json={"choices":[{"message":message}]})
        provider = GroqProvider("dummy", "demo", httpx.MockTransport(fake))
        with contextlib.redirect_stdout(io.StringIO()):
            result = await run_agent("Оціни RAG", provider, "fixture")
        self.assertEqual(len(requests), 2)
        self.assertEqual(result["efficiency_index"], 88.4)

if __name__ == "__main__":
    unittest.main()
