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


# --- Admin: thêm sản phẩm ---

def test_create_product(client):
    resp = client.post("/api/products", json={
        "name": "Samsung Galaxy S23",
        "category": "laptop",
        "grade": "A",
        "battery": 95,
        "price": 9900000,
        "stock": 10,
        "description": "Điện thoại mới",
    })
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "Samsung Galaxy S23"
    assert data["price"] == 9900000
    assert data["stock"] == 10
    assert data["battery"] == 95
    assert data["id"]  # id được tạo tự động


def test_create_product_no_battery(client):
    """Phụ kiện không cần battery."""
    resp = client.post("/api/products", json={
        "name": "Cáp USB-C",
        "category": "laptop",
        "grade": "A",
        "price": 150000,
        "stock": 20,
    })
    assert resp.status_code == 201
    assert resp.json()["battery"] is None


def test_create_product_shows_in_list(client):
    """Sản phẩm mới phải xuất hiện trong danh sách."""
    client.post("/api/products", json={
        "name": "Sản phẩm mới",
        "category": "laptop",
        "grade": "B",
        "price": 5000000,
        "stock": 3,
    })
    resp = client.get("/api/products")
    names = [p["name"] for p in resp.json()]
    assert "Sản phẩm mới" in names


# --- Admin: sửa sản phẩm ---

def test_update_product_price(client):
    resp = client.put("/api/products/t01", json={"price": 12000000})
    assert resp.status_code == 200
    assert resp.json()["price"] == 12000000


def test_update_product_stock(client):
    resp = client.put("/api/products/t01", json={"stock": 99})
    assert resp.status_code == 200
    assert resp.json()["stock"] == 99


def test_update_product_grade(client):
    resp = client.put("/api/products/t01", json={"grade": "A"})
    assert resp.status_code == 200
    assert resp.json()["grade"] == "A"


def test_update_product_not_found(client):
    resp = client.put("/api/products/xxx", json={"price": 1000})
    assert resp.status_code == 404


def test_update_product_reflects_in_store(client):
    """Sửa tên sản phẩm phải hiển thị ngay khi GET lại."""
    client.put("/api/products/t01", json={"name": "Tên mới"})
    resp = client.get("/api/products/t01")
    assert resp.json()["name"] == "Tên mới"


# --- Admin: danh sách đơn hàng ---

def test_list_orders_empty(client):
    resp = client.get("/api/orders")
    assert resp.status_code == 200
    assert resp.json() == []


def test_list_orders_newest_first(client):
    """Đơn hàng mới nhất phải ở đầu danh sách."""
    for name in ["Khách A", "Khách B", "Khách C"]:
        client.post("/api/orders", json={
            "customer_name": name,
            "customer_phone": "0901234567",
            "customer_email": "a@a.com",
            "customer_address": "addr",
            "items": [{"product_id": "t01", "quantity": 1}],
        })

    resp = client.get("/api/orders")
    orders = resp.json()
    assert len(orders) == 3
    assert orders[0]["customer_name"] == "Khách C"  # mới nhất đầu tiên
