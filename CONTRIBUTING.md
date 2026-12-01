# Contributing

These are the same checks CI runs (`.github/workflows/ci.yml`).

## Python

```
uv sync --locked
uv run ruff check .
uv run mypy packages/core/src packages/index/src packages/demo_servers packages/agents packages/replay apps
uv run pytest
```

Tests that need Postgres skip when it is not running; CI runs them against a
real database.

## Web UI

```
cd apps/web
npm ci
npm run typecheck
npm run build
npm run e2e        # Playwright against a stub API, no database needed
```

## Conventions

- Conventional Commits (`feat(api): ...`, `fix(core): ...`, `docs: ...`).
- Small commits that each leave the repository working.
- Significant design decisions get an ADR in `docs/adr/`.
- Comment code whose reason is not obvious; prefer simple over clever.
- Only report benchmark numbers you measured, with the machine they came from.
- API keys come from environment variables and are never committed.
