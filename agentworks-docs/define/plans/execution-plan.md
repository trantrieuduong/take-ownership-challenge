# Execution Plan

## Detailed Analysis Summary

### Change Impact Assessment
- **User-facing changes**: Yes - toàn bộ store và admin UI
- **Structural changes**: Yes - greenfield, tạo mới hoàn toàn
- **Data model changes**: Yes - Products, Orders, OrderLines
- **API changes**: Yes - REST API mới
- **NFR impact**: Low - chạy local, không cần scale

### Risk Assessment
- **Risk Level**: Low (greenfield, chạy local)
- **Rollback Complexity**: Easy
- **Testing Complexity**: Moderate (unit + e2e)

---

## Workflow

```
DEFINE PHASE
  [x] Workspace Scan        - COMPLETED
  [x] Requirements Analysis - COMPLETED
  [x] Delivery Planning     - COMPLETED
  [ ] User Stories          - SKIP (simple, không cần)
  [ ] Solution Design       - SKIP (greenfield rõ ràng)
  [ ] Work Breakdown        - SKIP (1 unit)

DELIVER PHASE
  [ ] Functional Design     - SKIP (lean)
  [ ] NFR                   - SKIP (lean)
  [ ] NFR Design            - SKIP (lean)
  [ ] Infrastructure Design - SKIP (local only)
  [ ] Implementation        - EXECUTE (1 unit: take-ownership-shop)
  [ ] Build and Verify      - EXECUTE
```

---

## Phases to Execute

### DEFINE PHASE
- [x] Workspace Scan (COMPLETED)
- [x] Requirements Analysis (COMPLETED)
- [x] Delivery Planning (COMPLETED)
- [ ] User Stories - SKIP (lean, greenfield rõ ràng)
- [ ] Solution Design - SKIP (stack và structure đã định sẵn)
- [ ] Work Breakdown - SKIP (1 unit duy nhất)

### DELIVER PHASE
- [ ] Functional Design - SKIP (lean)
- [ ] Non-Functional Requirements - SKIP (lean, local only)
- [ ] Non-Functional Requirements Design - SKIP (lean)
- [ ] Infrastructure Design - SKIP (local, không có cloud)
- [ ] Implementation - EXECUTE (unit: take-ownership-shop)
- [ ] Build and Verify - EXECUTE

### OPERATE PHASE
- [ ] Operate - PLACEHOLDER

---

## Unit of Work: take-ownership-shop

Toàn bộ ứng dụng gộp làm 1 unit:

### Backend (Python/FastAPI)
- `backend/app/main.py` - FastAPI app
- `backend/app/db.py` - SQLAlchemy engine + init DB
- `backend/app/models.py` - table definitions
- `backend/app/routes/products.py` - CRUD products
- `backend/app/routes/orders.py` - create + list orders
- `backend/app/rules/shipping.py` - shipping rules
- `backend/app/rules/stock.py` - stock rules
- `backend/tests/` - pytest tests
- `backend/seed.py` - seed script
- `pyproject.toml` + `uv.lock`

### Frontend (React/TypeScript/Vite)
- `frontend/src/pages/` - Home, Product, Cart, Checkout, Confirmation, AdminProducts, AdminOrders
- `frontend/src/components/` - Header, GradeBadge, BatteryBar, MoneyDisplay
- `frontend/src/api.ts` - axios calls to backend
- `frontend/tests/` - Vitest tests

### E2E
- `e2e/order.spec.ts` - Playwright test

### Root config
- `package.json` - npm scripts
- `frontend/package.json` - Vite workspace

---

## Estimated Timeline
- **Total Phases**: 2 (Implementation + Build & Verify)
- **Estimated Duration**: 70-80 phút

## Success Criteria
- `npm test` pass
- Mua hàng end-to-end hoạt động
- Admin CRUD hoạt động
- Đúng brand
