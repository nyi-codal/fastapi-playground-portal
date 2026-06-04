# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A multi-user API credential management portal with a built-in HTTP playground. Users register, store API credentials at configurable access-scope tiers (read-only, read-write, admin), define reusable predefined endpoints, and fire live HTTP requests through the playground — all from a single-page frontend served by the same FastAPI process.

## Commands

```bash
# Install dependencies and set up pre-commit hooks
make setup

# Run development server
make run          # production mode (uvicorn)

# Lint, format, type-check
make lint
make format
make type-check

# Run full test suite
make test

# Run a single test file
uv run pytest src/tests/test_auth.py

# Run tests matching a name
uv run pytest src/tests/ -k "test_scope"
```

All commands use `uv`. The virtualenv is at `.venv/`.

## Architecture

```
src/
  fastapi_demo/
    main.py          # App factory, lifespan, router + static file mounting
    config.py        # pydantic-settings: SECRET_KEY, DATABASE_URL, token TTL
    database.py      # SQLite engine singleton, get_session dependency
    deps.py          # get_current_user (JWT → User), CurrentUser / SessionDep aliases
    models/          # SQLModel table classes
      user.py        # User
      credential.py  # Credential + CredentialScope enum
      endpoint.py    # PredefinedEndpoint
    schemas/         # Pydantic BaseModel request/response shapes (no table=True)
      auth.py        credential.py  endpoint.py  playground.py
    routers/         # APIRouter modules, one per resource
      auth.py        credentials.py  endpoints.py  playground.py
    services/
      auth.py        # passlib bcrypt hashing, python-jose JWT encode/decode
      scope.py       # enforce_scope() — pure function, no FastAPI machinery
      http_client.py # module-level httpx.AsyncClient, managed by lifespan
    static/          # Frontend SPA (served from GET / and /static/*)
      index.html  styles.css  app.js
  tests/
    conftest.py      # In-memory SQLite engine (StaticPool), TestClient, auth fixtures
    test_auth.py  test_credentials.py  test_endpoints.py
    test_playground.py  test_scope.py
```

### Key design decisions

- **Separation of concerns**: SQLModel table models live in `models/`, wire-format Pydantic schemas live in `schemas/`. Never mix `table=True` with response models.
- **Ownership checks return 404**: `get_credential_or_404` returns 404 (not 403) when a user accesses another user's resource, to avoid confirming existence.
- **Scope enforcement is a pure function**: `services/scope.py:enforce_scope()` takes a scope enum and HTTP method string; it raises `HTTPException(403)`. No FastAPI dependencies, trivially unit-testable.
- **StaticFiles mount is last**: `app.mount("/static", StaticFiles(...))` and `GET /` route are registered after all API routers so API paths always take precedence.
- **Frontend is same-origin**: The JS frontend (`static/app.js`) calls the API on the same host/port — no CORS configuration needed.

### Data flow: playground request

```
POST /playground/run
  → get_current_user (decode JWT → load User from DB)
  → _get_owned_credential (SELECT Credential WHERE owner_id = user.id)
  → enforce_scope(credential.scope, request.method)
  → http_client.fire_request(method, url, headers, body)
  → PlaygroundResponse(status_code, headers, body, elapsed_ms)
```

## Testing

Tests use an in-memory SQLite engine with `StaticPool` — this ensures all sessions share one connection so tables created by the lifespan are visible to request handlers. The `client` fixture patches `database._engine` before the TestClient context opens so the lifespan writes to the test engine.

Playground tests mock `fastapi_demo.services.http_client.fire_request` with `unittest.mock.AsyncMock` so no real outbound HTTP occurs.

## Tooling

| Tool | Config | Notes |
|---|---|---|
| **ruff** | `pyproject.toml [tool.ruff]` | Lint + format; rules E, F, I (isort), B (bugbear); line-length 100 |
| **mypy** | `pyproject.toml [tool.mypy]` | Strict mode; `explicit_package_bases = true` avoids double-discovery with `src/` layout |
| **pre-commit** | `.pre-commit-config.yaml` | Runs ruff + mypy on every commit |
| **uv** | `pyproject.toml` | Package manager; lock file at `uv.lock` |
| **pytest** | `pyproject.toml` (asyncio strict) | `pytest-asyncio` mode = STRICT |

Python version: 3.14 (pinned via `.python-version`).

## Known constraints

- **bcrypt pinned to `<5.0`**: `passlib 1.7.4` is incompatible with `bcrypt 5.x` (the newer version enforces the 72-byte limit in a way that breaks passlib's internal wrap-bug detection). Kept at `>=4.0,<5.0`.
- **SQLite for persistence**: The database writes to `playground.db` in the project root at runtime. Switch to Postgres by changing `settings.database_url` in `.env` or environment — no other changes needed.
- **No CORS middleware**: Frontend is served from the same FastAPI process, so browser same-origin policy applies and no CORS headers are needed.
