"""Tests API endpoint cơ bản."""
import os
import tempfile
import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def client(tmp_path):
    """Tạo test client với database riêng."""
    db_file = tmp_path / "test.db"
    os.environ["DATABASE_URL"] = str(db_file)

    # Import sau khi set env var
    from backend.app.db import engine as _e
    import importlib
    import backend.app.db as db_module
    db_module.DB_PATH = str(db_file)
    db_module.engine = __import__("sqlalchemy").create_engine(
        f"sqlite:///{db_file}", connect_args={"check_same_thread": False}
    )

    from backend.app.models import create_tables
    create_tables(db_module.engine)

    # Seed test data
    from sqlalchemy import text
    with db_module.engine.connect() as conn:
        conn.execute(text("INSERT INTO categories (slug, name) VALUES ('laptop', 'Laptop')"))
        conn.execute(text("INSERT INTO grades (code, name) VALUES ('A', 'Như mới')"))
        conn.execute(text("""
            INSERT INTO products (id, name, category, grade, battery, price, stock, image, description)
            VALUES ('t01', 'Test Laptop', 'laptop', 'A', 90, 10000000, 5, NULL, 'Test')
        """))
        conn.execute(text("""
            INSERT INTO products (id, name, category, grade, battery, price, stock, image, description)
            VALUES ('t02', 'No Stock', 'laptop', 'A', 80, 5000000, 0, NULL, 'Out of stock')
        """))
        conn.execute(text("""
            INSERT INTO products (id, name, category, grade, battery, price, stock, image, description)
            VALUES ('t03', 'No Battery', 'laptop', 'A', NULL, 7000000, 3, NULL, 'Battery null')
        """))
        conn.commit()

    from backend.app.main import app
    with TestClient(app) as c:
        yield c

    del os.environ["DATABASE_URL"]


def test_list_products(client):
    resp = client.get("/api/products")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 2


def test_get_product(client):
    resp = client.get("/api/products/t01")
    assert resp.status_code == 200
    assert resp.json()["name"] == "Test Laptop"


def test_get_product_not_found(client):
    resp = client.get("/api/products/xxx")
    assert resp.status_code == 404


def test_create_order(client):
    resp = client.post("/api/orders", json={
        "customer_name": "Nguyen Van A",
        "customer_phone": "0901234567",
        "customer_email": "test@example.com",
        "customer_address": "123 Nguyen Hue, Ho Chi Minh",
        "items": [{"product_id": "t01", "quantity": 1}]
    })
    assert resp.status_code == 201
    data = resp.json()
    # price=10M > 500K threshold, free shipping
    assert data["total"] == 10000000
    assert data["shipping_fee"] == 0


def test_create_order_free_shipping(client):
    resp = client.post("/api/orders", json={
        "customer_name": "Nguyen Van B",
        "customer_phone": "0901234568",
        "customer_email": "b@example.com",
        "customer_address": "456 Le Loi",
        "items": [{"product_id": "t01", "quantity": 1}]
    })
    assert resp.status_code == 201
    # price=10M > threshold, free shipping
    assert resp.json()["shipping_fee"] == 0


def test_create_order_out_of_stock(client):
    resp = client.post("/api/orders", json={
        "customer_name": "Test",
        "customer_phone": "0901234567",
        "customer_email": "t@t.com",
        "customer_address": "addr",
        "items": [{"product_id": "t02", "quantity": 1}]
    })
    assert resp.status_code == 400


def test_create_order_exceeds_stock(client):
    resp = client.post("/api/orders", json={
        "customer_name": "Test",
        "customer_phone": "0901234567",
        "customer_email": "t@t.com",
        "customer_address": "addr",
        "items": [{"product_id": "t01", "quantity": 100}]
    })
    assert resp.status_code == 400


def test_stock_decrements_after_order(client):
    # Lấy stock ban đầu
    p = client.get("/api/products/t01").json()
    original_stock = p["stock"]

    client.post("/api/orders", json={
        "customer_name": "Test",
        "customer_phone": "0901234567",
        "customer_email": "t@t.com",
        "customer_address": "addr",
        "items": [{"product_id": "t01", "quantity": 2}]
    })

    p_after = client.get("/api/products/t01").json()
    assert p_after["stock"] == original_stock - 2


def test_sort_by_price_asc(client):
    resp = client.get("/api/products?sort=price&order=asc")
    assert resp.status_code == 200
    data = resp.json()
    prices = [p["price"] for p in data]
    assert prices == sorted(prices)
    assert data[0]["id"] == "t02"  # 5.000.000


def test_sort_by_price_desc(client):
    resp = client.get("/api/products?sort=price&order=desc")
    assert resp.status_code == 200
    data = resp.json()
    prices = [p["price"] for p in data]
    assert prices == sorted(prices, reverse=True)
    assert data[0]["id"] == "t01"  # 10.000.000


def test_sort_by_battery_desc_nulls_last(client):
    resp = client.get("/api/products?sort=battery&order=desc")
    assert resp.status_code == 200
    data = resp.json()
    batteries = [p["battery"] for p in data]
    non_null = [b for b in batteries if b is not None]
    assert non_null == sorted(non_null, reverse=True)
    assert batteries[-1] is None  # sản phẩm không pin nằm cuối
    assert data[0]["id"] == "t01"  # 90%


def test_sort_invalid_field_ignored(client):
    resp = client.get("/api/products?sort=evil&order=asc")
    assert resp.status_code == 200
    assert len(resp.json()) >= 2


def _place_order(client, qty=1):
    resp = client.post(
        "/api/orders",
        json={
            "customer_name": "Nguyễn Văn A",
            "customer_phone": "0900123456",
            "customer_email": "a@example.com",
            "customer_address": "123 Lê Lợi, Q1",
            "items": [{"product_id": "t01", "quantity": qty}],
        },
    )
    assert resp.status_code == 201
    return resp.json()


def test_delete_product_blocked_when_in_order(client):
    _place_order(client)
    resp = client.delete("/api/products/t01")
    assert resp.status_code == 409


def test_delete_product_ok(client):
    resp = client.delete("/api/products/t03")
    assert resp.status_code == 200
    assert client.get("/api/products/t03").status_code == 404


def test_delete_product_not_found(client):
    assert client.delete("/api/products/nope").status_code == 404


def test_update_order_status_completed(client):
    order = _place_order(client)
    resp = client.patch(f"/api/orders/{order['id']}", json={"status": "Completed"})
    assert resp.status_code == 200
    assert resp.json()["status"] == "Completed"


def test_update_order_status_cancelled_restores_stock(client):
    # t01 có 5 tồn kho
    order = _place_order(client, qty=2)  # còn 3
    before = client.get("/api/products/t01").json()["stock"]
    assert before == 3

    resp = client.patch(f"/api/orders/{order['id']}", json={"status": "Cancelled"})
    assert resp.status_code == 200
    after = client.get("/api/products/t01").json()["stock"]
    assert after == 5  # hoàn lại 2


def test_update_order_status_cancelled_then_new_deducts_stock(client):
    order = _place_order(client, qty=2)
    client.patch(f"/api/orders/{order['id']}", json={"status": "Cancelled"})
    resp = client.patch(f"/api/orders/{order['id']}", json={"status": "New"})
    assert resp.status_code == 200
    stock = client.get("/api/products/t01").json()["stock"]
    assert stock == 3  # trừ lại 2


def test_update_order_status_invalid(client):
    order = _place_order(client)
    resp = client.patch(f"/api/orders/{order['id']}", json={"status": "Zzz"})
    assert resp.status_code == 400


def test_update_order_status_not_found(client):
    resp = client.patch("/api/orders/ORD-NOPE", json={"status": "Completed"})
    assert resp.status_code == 404


def test_get_single_order(client):
    order = _place_order(client)
    resp = client.get(f"/api/orders/{order['id']}")
    assert resp.status_code == 200
    data = resp.json()
    assert data["id"] == order["id"]
    assert len(data["lines"]) == 1
    assert data["lines"][0]["product_id"] == "t01"


def test_admin_overview(client):
    _place_order(client)
    resp = client.get("/api/admin/overview")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_products"] >= 2
    assert data["total_orders"] >= 1
    assert data["orders_by_status"]["New"] >= 1
    assert data["revenue"] > 0
