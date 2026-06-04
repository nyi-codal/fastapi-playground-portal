setup:
	uv sync
	uv run pre-commit install

run:
	uv run fastapi run src/fastapi_demo/main.py

lint:
	uv run ruff check src/

format:
	uv run ruff format src/
	uv run ruff check src/ --fix

type-check:
	uv run mypy src/

test:
	uv run pytest src/tests/
