from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, insert, update, delete
from typing import Optional
import uuid

from backend.app.db import get_engine
from backend.app.models import products, categories, grades, order_lines

router = APIRouter(prefix="/api/products", tags=["products"])


class ProductCreate(BaseModel):
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int
    image: Optional[str] = None
    description: Optional[str] = ""


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    grade: Optional[str] = None
    battery: Optional[int] = None
    price: Optional[int] = None
    stock: Optional[int] = None
    image: Optional[str] = None
    description: Optional[str] = None


def row_to_dict(row) -> dict:
    return dict(row._mapping)


SORT_COLUMNS = {
    "price": products.c.price,
    "battery": products.c.battery,
    "name": products.c.name,
}


@router.get("")
def list_products(
    search: Optional[str] = None,
    category: Optional[str] = None,
    grade: Optional[str] = None,
    sort: Optional[str] = None,
    order: Optional[str] = None,
):
    engine = get_engine()
    with engine.connect() as conn:
        q = select(products)
        if search:
            q = q.where(products.c.name.ilike(f"%{search}%"))
        if category:
            q = q.where(products.c.category == category)
        if grade:
            q = q.where(products.c.grade == grade)
        if sort in SORT_COLUMNS:
            col = SORT_COLUMNS[sort]
            direction = "desc" if (order or "").lower() == "desc" else "asc"
            # Battery có thể NULL: đẩy xuống cuối danh sách
            if col is products.c.battery:
                q = q.order_by(
                    (col.is_(None)), getattr(col, direction)()
                )
            else:
                q = q.order_by(getattr(col, direction)())
        rows = conn.execute(q).fetchall()
    return [row_to_dict(r) for r in rows]


@router.get("/categories")
def list_categories():
    engine = get_engine()
    with engine.connect() as conn:
        rows = conn.execute(select(categories)).fetchall()
    return [row_to_dict(r) for r in rows]


@router.get("/grades")
def list_grades():
    engine = get_engine()
    with engine.connect() as conn:
        rows = conn.execute(select(grades)).fetchall()
    return [row_to_dict(r) for r in rows]


@router.get("/{product_id}")
def get_product(product_id: str):
    engine = get_engine()
    with engine.connect() as conn:
        row = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Sản phẩm không tồn tại")
    return row_to_dict(row)


@router.post("", status_code=201)
def create_product(data: ProductCreate):
    engine = get_engine()
    new_id = "p" + str(uuid.uuid4())[:8]
    with engine.connect() as conn:
        conn.execute(
            insert(products).values(
                id=new_id,
                name=data.name,
                category=data.category,
                grade=data.grade,
                battery=data.battery,
                price=data.price,
                stock=data.stock,
                image=data.image,
                description=data.description,
            )
        )
        conn.commit()
        row = conn.execute(select(products).where(products.c.id == new_id)).fetchone()
    return row_to_dict(row)


@router.put("/{product_id}")
def update_product(product_id: str, data: ProductUpdate):
    engine = get_engine()
    with engine.connect() as conn:
        existing = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Sản phẩm không tồn tại")

        values = {k: v for k, v in data.model_dump().items() if v is not None}
        if values:
            conn.execute(
                update(products).where(products.c.id == product_id).values(**values)
            )
            conn.commit()

        row = conn.execute(select(products).where(products.c.id == product_id)).fetchone()
    return row_to_dict(row)


@router.delete("/{product_id}")
def delete_product(product_id: str):
    engine = get_engine()
    with engine.connect() as conn:
        existing = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Sản phẩm không tồn tại")

        # Sản phẩm đã nằm trong đơn hàng thì không được xóa (FK order_lines)
        used = conn.execute(
            select(order_lines.c.id).where(order_lines.c.product_id == product_id)
        ).fetchone()
        if used is not None:
            raise HTTPException(
                status_code=409,
                detail="Sản phẩm đã có trong đơn hàng, không thể xóa. Hãy đặt tồn kho về 0.",
            )

        conn.execute(delete(products).where(products.c.id == product_id))
        conn.commit()
    return {"ok": True}
