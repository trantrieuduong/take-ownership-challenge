"""
Script reset database về dữ liệu mẫu.
Chạy bằng: uv run python backend/seed.py
"""
import sys
import json
from pathlib import Path

ROOT = Path(__file__).parent.parent
# Thêm root vào sys.path để import backend
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

DB_PATH = ROOT / "data" / "shop.db"
SEED_PATH = ROOT / "seed" / "seed-products.json"


def seed():
    DB_PATH.parent.mkdir(exist_ok=True)

    from sqlalchemy import text, create_engine
    engine = create_engine(f"sqlite:///{DB_PATH}", connect_args={"check_same_thread": False})

    from backend.app.models import create_tables
    create_tables(engine)

    data = json.loads(SEED_PATH.read_text(encoding="utf-8"))

    with engine.connect() as conn:
        # Xóa toàn bộ dữ liệu (đơn hàng trước, rồi sản phẩm)
        conn.execute(text("DELETE FROM order_lines"))
        conn.execute(text("DELETE FROM orders"))
        conn.execute(text("DELETE FROM products"))
        conn.execute(text("DELETE FROM grades"))
        conn.execute(text("DELETE FROM categories"))

        for cat in data["categories"]:
            conn.execute(
                text("INSERT INTO categories (slug, name) VALUES (:slug, :name)"),
                {"slug": cat["slug"], "name": cat["name"]},
            )

        for grade in data["grades"]:
            conn.execute(
                text("INSERT INTO grades (code, name) VALUES (:code, :name)"),
                {"code": grade["code"], "name": grade["name"]},
            )

        for p in data["products"]:
            conn.execute(
                text("""
                    INSERT INTO products (id, name, category, grade, battery, price, stock, image, description)
                    VALUES (:id, :name, :category, :grade, :battery, :price, :stock, :image, :description)
                """),
                {
                    "id": p["id"],
                    "name": p["name"],
                    "category": p["category"],
                    "grade": p["grade"],
                    "battery": p.get("battery"),
                    "price": p["price"],
                    "stock": p["stock"],
                    "image": p.get("image"),
                    "description": p.get("description", ""),
                },
            )

        conn.commit()

    print(f"Seeded {len(data['products'])} products. Database: {DB_PATH}")


if __name__ == "__main__":
    seed()
