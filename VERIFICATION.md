# Verification record

2026-12-22 — local development environment, Python 3.12.16.

- PASS: compileall, VS Code tasks JSON parse.
- PASS: real MCP stdio discovery, 3 tools; 9 valid/invalid/recovery calls.
- PASS: unittest (10 tests) — mathematical checks, dataset validation, directionality, speed boundary, tool argument validation, actual MCP fixture and HTTP mock integration and provider error handling.
- PASS: direct demo (three actual calls, no model); fixture mode (simulated model choice and actual call).
- NOT RUN: clean external dependency installation, Windows/Ubuntu physical setup, live Groq API (no key used), GitHub publishing.
- Non-blocking warning: installed pydantic-settings warns about the lifespan field; all local checks still passed.
- Dataset and weights are illustrative only.

## v2.0 web dashboard (2026-12-22)

- PASS: 16 Python tests (previous 10 + six FastAPI tests); real MCP stdio dashboard and comparison, authorization of synthetic Groq requests, provider error, simulated model response and handler validation.
- PASS: protocol probe (3 real tools; 9 calls); existing server and calculation logic unchanged.
- PASS: JavaScript syntax and static HTML ID/asset validation; Node DOM-test-double smoke with actual local HTTP API (dashboard, metric selector, weight preview/invalid weights, comparison, journal/export, chat consent and missing-key state). This does not verify browser rendering.
- Browser launch attempted, but this executor has only a Chromium wrapper and no browser executable; desktop/mobile rendering is NOT verified here. No live Groq key used by the update tests. User previously verified the original CLI Groq integration separately.
- Web launch: local Uvicorn startup and /api/status verified. New web mode is intended to be checked on user's own computer using their existing .env.
