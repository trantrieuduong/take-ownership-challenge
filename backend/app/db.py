import os
from pathlib import Path
from sqlalchemy import create_engine, MetaData

# Cho phép override database path qua biến môi trường (dùng cho tests)
DB_PATH = os.environ.get("DATABASE_URL", str(Path(__file__).parent.parent.parent / "data" / "shop.db"))

engine = create_engine(f"sqlite:///{DB_PATH}", connect_args={"check_same_thread": False})
metadata = MetaData()


def get_engine():
    return engine


def init_db():
    """Tạo bảng nếu chưa có, rồi seed dữ liệu mẫu nếu bảng trống."""
    from backend.app.models import create_tables
    create_tables(engine)

    from sqlalchemy import text
    with engine.connect() as conn:
        count = conn.execute(text("SELECT COUNT(*) FROM products")).scalar()
        if count == 0:
            _seed_initial_data(conn)
            conn.commit()


def _seed_initial_data(conn):
    import json
    from sqlalchemy import text

    seed_path = Path(__file__).parent.parent.parent / "seed" / "seed-products.json"
    if not seed_path.exists():
        return

    data = json.loads(seed_path.read_text(encoding="utf-8"))

    for cat in data.get("categories", []):
        conn.execute(
            text("INSERT OR IGNORE INTO categories (slug, name) VALUES (:slug, :name)"),
            {"slug": cat["slug"], "name": cat["name"]},
        )

    for grade in data.get("grades", []):
        conn.execute(
            text("INSERT OR IGNORE INTO grades (code, name) VALUES (:code, :name)"),
            {"code": grade["code"], "name": grade["name"]},
        )

    for p in data.get("products", []):
        conn.execute(
            text("""
                INSERT OR IGNORE INTO products
                    (id, name, category, grade, battery, price, stock, image, description)
                VALUES
                    (:id, :name, :category, :grade, :battery, :price, :stock, :image, :description)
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
