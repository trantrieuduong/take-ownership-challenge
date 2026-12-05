# Build Instructions

## Prerequisites
- Node.js 22.12+
- Python 3.12+
- uv (Python package manager)
- Google Chrome (cho E2E test)

## Install
```
npm install
```
Lệnh này cài Node dependencies và chạy `uv sync` tự động.

## Dev Server
```
npm run dev
```
- Backend: http://localhost:8000
- Frontend: http://localhost:5173

## Seed Data
```
npm run seed
```
Reset database về 10 sản phẩm mẫu, xóa toàn bộ đơn hàng.

## Run All Tests
```
npm test
```
Chạy: pytest (backend) + vitest (frontend) + Playwright (e2e)
