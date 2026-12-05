# Hướng dẫn triển khai

## Yêu cầu hệ thống

| Công cụ | Phiên bản |
|---|---|
| Node.js | 22.12 trở lên |
| Python | 3.12 trở lên |
| uv | Mới nhất (`pip install uv` hoặc `curl -LsSf https://astral.sh/uv/install.sh \| sh`) |
| Google Chrome | Bất kỳ (cho E2E test) |

## Cài đặt lần đầu

```bash
npm install
```

Lệnh này tự động:
1. Cài Node dependencies (React, Vite, Playwright, ...)
2. Chạy `uv sync` để cài Python dependencies (FastAPI, SQLAlchemy, ...)
3. Tạo `uv.lock`

## Khởi động

```bash
npm run dev
```

Mở hai server song song:
- **Backend** FastAPI tại `http://localhost:8000`
- **Frontend** Vite tại `http://localhost:5173`

Truy cập `http://localhost:5173` để xem app.

Lần khởi động đầu tiên, database tự tạo tại `data/shop.db` và tải 10 sản phẩm mẫu.

## Reset dữ liệu

```bash
npm run seed
```

Xóa toàn bộ đơn hàng, reset về 10 sản phẩm trong `seed/seed-products.json`.

## Chạy tests

```bash
npm test
```

Chạy ba bộ test:
1. `pytest backend/tests/` — 30 tests (shipping, stock, API)
2. `vitest run` — 15 tests (components, cart)
3. Playwright E2E — đặt hàng end-to-end (cần Google Chrome)

Chạy riêng từng bộ:
```bash
npm run test:backend    # chỉ pytest
npm run test:frontend   # chỉ vitest
npm run test:e2e        # chỉ Playwright
```

## Cấu trúc thư mục

```
take-ownership-challenge/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app
│   │   ├── db.py            # SQLAlchemy engine + init
│   │   ├── models.py        # Bảng dữ liệu
│   │   ├── routes/
│   │   │   ├── products.py  # API /api/products
│   │   │   └── orders.py    # API /api/orders
│   │   └── rules/
│   │       ├── shipping.py  # Quy tắc phí ship
│   │       └── stock.py     # Quy tắc tồn kho
│   ├── tests/               # pytest tests
│   └── seed.py              # Script reset data
├── frontend/
│   ├── src/
│   │   ├── pages/           # Home, Product, Cart, Checkout, Confirmation, Admin*
│   │   ├── components/      # Header, GradeBadge, BatteryBar, MoneyDisplay
│   │   ├── store/cart.ts    # Cart state
│   │   └── api.ts           # Axios calls
│   └── tests/               # Vitest tests
├── e2e/
│   └── order.spec.ts        # Playwright test
├── data/
│   └── shop.db              # SQLite database (tự tạo)
├── seed/
│   ├── seed-products.json   # Dữ liệu mẫu (không sửa)
│   └── images/              # Ảnh sản phẩm (không sửa)
├── docs/                    # Yêu cầu, stack, brand (không sửa)
├── agentworks-docs/         # Tài liệu AgentWorks
├── package.json
├── pyproject.toml
├── playwright.config.ts
└── SUBMISSION.md
```

## API endpoints

| Method | Path | Mô tả |
|---|---|---|
| GET | `/api/products` | Danh sách sản phẩm (search, category, grade) |
| GET | `/api/products/{id}` | Chi tiết sản phẩm |
| POST | `/api/products` | Tạo sản phẩm mới |
| PUT | `/api/products/{id}` | Cập nhật sản phẩm |
| GET | `/api/products/categories` | Danh sách danh mục |
| GET | `/api/products/grades` | Danh sách tình trạng |
| GET | `/api/orders` | Danh sách đơn hàng (mới nhất trước) |
| POST | `/api/orders` | Tạo đơn hàng (trừ tồn kho) |
| GET | `/images/{filename}` | Ảnh sản phẩm |

## Quy tắc nghiệp vụ

**Phí ship:**
- Subtotal >= 500.000 ₫ → miễn phí
- Subtotal < 500.000 ₫ → 30.000 ₫

**Tồn kho:**
- Không mua được khi stock = 0
- Không mua được khi quantity > stock
- Đặt hàng thành công → trừ stock ngay

**Mã đơn hàng:** `ORD-XXXXXXXX` (8 ký tự hex ngẫu nhiên)

## Lưu ý

- Database lưu tại `data/shop.db`, tồn tại sau restart.
- `data/` không được commit (`.gitignore`).
- Không sửa `docs/` và `seed/`.
- Backend phục vụ ảnh tại `/images/` từ `seed/images/`.
