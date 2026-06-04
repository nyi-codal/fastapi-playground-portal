# API Playground Portal

A self-hosted web portal for managing API credentials and firing live HTTP requests from your browser. Built with FastAPI, SQLModel, and a vanilla-JS single-page frontend.

## Features

- **Multi-user auth** — JWT-based registration and login; each user's data is fully isolated.
- **Credential management** — Store API keys with a name, optional secret, base URL, and access scope.
- **Access scopes** — Three tiers control which HTTP methods the playground permits:
  - `read_only` — GET only
  - `read_write` — GET, POST, PUT, PATCH
  - `admin` — all methods including DELETE
- **Predefined endpoints** — Save reusable endpoint configs (method, path, default headers, default body) and fire them with one click.
- **API Playground** — Free-form request builder (pick credential, method, full URL, custom headers, JSON body) with a live response viewer.
- **Interactive docs** — FastAPI auto-generated Swagger UI at `/docs`.

## Quick Start

**Prerequisites:** Python 3.11+, [uv](https://docs.astral.sh/uv/)

```bash
git clone <repo-url>
cd FastAPIDemo

# Install dependencies and configure pre-commit hooks
make setup

# Start the server
make run
```

Open `http://localhost:8000` — the portal loads in your browser.

> **API docs** are also available at `http://localhost:8000/docs`.

## Development

```bash
make lint        # ruff check
make format      # ruff format + auto-fix
make type-check  # mypy (strict)
make test        # pytest (39 tests)
```

### Environment variables

Create a `.env` file in the project root to override defaults:

```env
SECRET_KEY=change-me-to-a-long-random-string
DATABASE_URL=sqlite:///./playground.db
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

To use PostgreSQL instead of SQLite:
```env
DATABASE_URL=postgresql+psycopg2://user:password@localhost/dbname
```

## API Reference

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | — | Create account, returns JWT |
| POST | `/auth/login` | — | Login, returns JWT |
| GET | `/credentials` | JWT | List your credentials |
| POST | `/credentials` | JWT | Create a credential |
| GET | `/credentials/{id}` | JWT | Get one credential |
| PUT | `/credentials/{id}` | JWT | Full replace |
| PATCH | `/credentials/{id}` | JWT | Partial update |
| DELETE | `/credentials/{id}` | JWT | Delete |
| GET | `/endpoints` | JWT | List predefined endpoints |
| POST | `/endpoints` | JWT | Create an endpoint |
| PUT | `/endpoints/{id}` | JWT | Update |
| DELETE | `/endpoints/{id}` | JWT | Delete |
| POST | `/playground/run` | JWT | Fire a free-form HTTP request |
| POST | `/playground/predefined/{id}` | JWT | Fire a predefined endpoint |

All authenticated routes require `Authorization: Bearer <token>` in the request header.

## Project Structure

```
src/
  fastapi_demo/   # Application package
    main.py       # App factory and lifespan
    models/       # SQLModel table classes
    schemas/      # Pydantic request/response models
    routers/      # One APIRouter per resource
    services/     # Business logic (auth, scope enforcement, HTTP client)
    static/       # Frontend SPA (index.html, styles.css, app.js)
  tests/          # pytest suite (39 tests, in-memory SQLite)
```

See [CLAUDE.md](CLAUDE.md) for architecture details and development guidance.

## Tech Stack

| Layer | Technology |
|---|---|
| Web framework | FastAPI 0.136+ |
| ORM | SQLModel (SQLAlchemy + Pydantic) |
| Database | SQLite (default), PostgreSQL-compatible |
| Auth | python-jose (JWT), passlib + bcrypt |
| HTTP client | httpx (async) |
| Frontend | Vanilla JS, DM Sans / DM Mono fonts |
| Testing | pytest, respx (mock HTTP) |
| Tooling | uv, ruff, mypy, pre-commit |
