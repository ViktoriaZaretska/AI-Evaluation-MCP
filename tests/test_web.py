"""Local web integration, real MCP subprocess, simulated Groq HTTP response."""
import unittest
from fastapi.testclient import TestClient
from agent import FixtureProvider
from groq_provider import ProviderError
from web_api import create_app

class WebTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(create_app(provider_factory=FixtureProvider))

    def test_home_assets_and_status(self):
        root = self.client.get("/")
        self.assertEqual(root.status_code, 200)
        self.assertIn("AI Evaluation MCP", root.text)
        self.assertIn("default-src 'self'", root.headers["content-security-policy"])
        for path in ["/assets/style.css", "/assets/app.js"]:
            self.assertEqual(self.client.get(path).status_code, 200)
        self.assertIn("synthetic_only", self.client.get("/api/status").json())

    def test_dashboard_real_mcp(self):
        response = self.client.get("/api/dashboard")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data["synthetic"])
        self.assertEqual([i["efficiency_index"] for i in data["configurations"]],
                         [63.6, 75.6, 88.4, 90.2])
        self.assertEqual(len(data["trace"]), 5)
        self.assertEqual(data["trace"][0]["event"], "MCP tools/list")

    def test_compare_real_mcp(self):
        r = self.client.get("/api/compare?candidate=RAG&reference=BASELINE")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()["result"]["efficiency_delta"], 24.8)
        self.assertEqual(r.json()["trace"][-1]["data"]["name"], "compare_configurations")
        self.assertEqual(self.client.get("/api/compare?candidate=RAG&reference=RAG").status_code, 422)
        self.assertEqual(self.client.get("/api/compare?candidate=OTHER&reference=RAG").status_code, 422)

    def test_chat_confirmed_with_simulated_provider(self):
        r = self.client.post("/api/chat",json={"question":"Порівняй RAG із BASELINE.","confirm_synthetic":True})
        self.assertEqual(r.status_code, 200)
        data=r.json()
        self.assertEqual(data["result"]["efficiency_delta"],24.8)
        self.assertIn("імітація",data["answer"])
        self.assertEqual(data["trace"][1]["event"],"Groq selected tool")
        self.assertTrue(data["synthetic"])

    def test_chat_unconfirmed_and_invalid(self):
        self.assertEqual(self.client.post("/api/chat",json={"question":"test","confirm_synthetic":False}).status_code,400)
        self.assertEqual(self.client.post("/api/chat",json={"question":" ","confirm_synthetic":True}).status_code,422)
        self.assertEqual(self.client.post("/api/chat",json={"question":"test","confirm_synthetic":"true"}).status_code,422)
        self.assertEqual(self.client.post("/api/chat",json={"question":"test","confirm_synthetic":True},
                         headers={"origin":"https://example.invalid"}).status_code,403)

    def test_provider_error(self):
        def fail():
            raise ProviderError("Відсутній тестовий ключ.")
        client=TestClient(create_app(provider_factory=fail))
        r=client.post("/api/chat",json={"question":"test","confirm_synthetic":True})
        self.assertEqual(r.status_code,502)
        self.assertEqual(r.json()["detail"],"Відсутній тестовий ключ.")

if __name__=="__main__":
    unittest.main()
