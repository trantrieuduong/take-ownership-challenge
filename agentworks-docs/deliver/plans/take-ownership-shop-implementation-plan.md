# Implementation Plan: take-ownership-shop

## Unit Context
- **Stories**: FR1-FR8 (toàn bộ requirements)
- **Dependencies**: None (greenfield)
- **Stack**: FastAPI + SQLAlchemy + SQLite / React + Vite + TypeScript

## Steps

- [x] Step 1: Root config files (package.json, pyproject.toml)
- [x] Step 2: Backend - db.py, models.py (SQLAlchemy tables)
- [x] Step 3: Backend - rules/shipping.py, rules/stock.py
- [x] Step 4: Backend - routes/products.py
- [x] Step 5: Backend - routes/orders.py
- [x] Step 6: Backend - main.py (FastAPI app, serve images)
- [x] Step 7: Backend - seed.py
- [x] Step 8: Backend - pytest tests (shipping, stock)
- [x] Step 9: Frontend - Vite config, index.html, main.tsx
- [x] Step 10: Frontend - api.ts
- [x] Step 11: Frontend - components (Header, GradeBadge, BatteryBar, MoneyDisplay)
- [x] Step 12: Frontend - pages (Home, Product, Cart, Checkout, Confirmation)
- [x] Step 13: Frontend - pages (AdminProducts, AdminOrders)
- [x] Step 14: Frontend - Vitest tests
- [x] Step 15: E2E - Playwright test
- [x] Step 16: Verify và chỉnh sửa
