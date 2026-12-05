---
inclusion: always
---

# Tech

The stack is fixed:

#[[file:docs/TECH_STACK.md]]

## Commands

Always keep these four working, from the repo root:

- `npm install`: installs both sides; its `postinstall` runs `uv sync`
- `npm run dev`: starts backend and frontend together
- `npm run seed`: resets the database to `seed/seed-products.json` and deletes every order
- `npm test`: runs Vitest, pytest and the Playwright test, and fails if any test fails

## Conventions

- Money is an integer number of VND. Format it only in the frontend, like `190.000 ₫`.
- Shipping and stock rules live in one place in the backend, with pytest tests next to them.
- The backend is the source of truth for prices and stock; the frontend never computes an order total on its own for saving.
- Use Python through `uv run`, never a bare `python`. Add packages with `uv add`, not `pip install`.
- Prefer popular libraries to custom code. No raw SQL: use SQLAlchemy Core.
