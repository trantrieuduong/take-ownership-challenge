from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, insert, update
from datetime import datetime, timezone
import uuid

from backend.app.db import get_engine
from backend.app.models import orders, order_lines, products
from backend.app.rules.shipping import calculate_total
from backend.app.rules.stock import can_purchase

router = APIRouter(prefix="/api/orders", tags=["orders"])

ORDER_STATUSES = ("New", "Shipping", "Completed", "Cancelled")


class OrderStatusUpdate(BaseModel):
    status: str


class OrderLineIn(BaseModel):
    product_id: str
    quantity: int


class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    items: list[OrderLineIn]


def row_to_dict(row) -> dict:
    return dict(row._mapping)


@router.get("")
def list_orders():
    engine = get_engine()
    with engine.connect() as conn:
        rows = conn.execute(
            select(orders).order_by(orders.c.created_at.desc())
        ).fetchall()
        result = []
        for order in rows:
            od = row_to_dict(order)
            od["created_at"] = od["created_at"].isoformat() if od.get("created_at") else None
            lines = conn.execute(
                select(order_lines).where(order_lines.c.order_id == od["id"])
            ).fetchall()
            od["lines"] = [row_to_dict(l) for l in lines]
            result.append(od)
    return result


@router.get("/{order_id}")
def get_order(order_id: str):
    engine = get_engine()
    with engine.connect() as conn:
        order = conn.execute(
            select(orders).where(orders.c.id == order_id)
        ).fetchone()
        if order is None:
            raise HTTPException(status_code=404, detail="Đơn hàng không tồn tại")
        od = row_to_dict(order)
        od["created_at"] = od["created_at"].isoformat() if od.get("created_at") else None
        lines = conn.execute(
            select(order_lines).where(order_lines.c.order_id == order_id)
        ).fetchall()
        od["lines"] = [row_to_dict(l) for l in lines]
    return od


@router.post("", status_code=201)
def create_order(data: OrderCreate):
    if not data.items:
        raise HTTPException(status_code=400, detail="Giỏ hàng trống")

    engine = get_engine()
    with engine.connect() as conn:
        # Lấy thông tin sản phẩm và kiểm tra tồn kho
        product_rows = {}
        for item in data.items:
            row = conn.execute(
                select(products).where(products.c.id == item.product_id)
            ).fetchone()
            if row is None:
                raise HTTPException(
                    status_code=400,
                    detail=f"Sản phẩm '{item.product_id}' không tồn tại",
                )
            product_rows[item.product_id] = row_to_dict(row)

        # Kiểm tra stock
        for item in data.items:
            p = product_rows[item.product_id]
            if not can_purchase(p["stock"], item.quantity):
                if p["stock"] == 0:
                    raise HTTPException(
                        status_code=400,
                        detail=f"'{p['name']}' đã hết hàng",
                    )
                raise HTTPException(
                    status_code=400,
                    detail=f"'{p['name']}' chỉ còn {p['stock']} sản phẩm",
                )

        # Tính tiền
        subtotal = sum(
            product_rows[item.product_id]["price"] * item.quantity
            for item in data.items
        )
        pricing = calculate_total(subtotal)

        order_id = "ORD-" + str(uuid.uuid4())[:8].upper()
        now = datetime.now(timezone.utc)

        # Tạo đơn hàng
        conn.execute(
            insert(orders).values(
                id=order_id,
                customer_name=data.customer_name,
                customer_phone=data.customer_phone,
                customer_email=data.customer_email,
                customer_address=data.customer_address,
                subtotal=pricing["subtotal"],
                shipping_fee=pricing["shipping_fee"],
                total=pricing["total"],
                status="New",
                created_at=now,
            )
        )

        # Tạo order lines + trừ tồn kho
        for item in data.items:
            p = product_rows[item.product_id]
            conn.execute(
                insert(order_lines).values(
                    order_id=order_id,
                    product_id=item.product_id,
                    product_name=p["name"],
                    unit_price=p["price"],
                    quantity=item.quantity,
                )
            )
            conn.execute(
                update(products)
                .where(products.c.id == item.product_id)
                .values(stock=p["stock"] - item.quantity)
            )

        conn.commit()

    return {
        "id": order_id,
        "subtotal": pricing["subtotal"],
        "shipping_fee": pricing["shipping_fee"],
        "total": pricing["total"],
        "status": "New",
    }


@router.patch("/{order_id}")
def update_order_status(order_id: str, data: OrderStatusUpdate):
    if data.status not in ORDER_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Trạng thái không hợp lệ. Chọn một trong: {', '.join(ORDER_STATUSES)}",
        )

    engine = get_engine()
    with engine.connect() as conn:
        order = conn.execute(
            select(orders).where(orders.c.id == order_id)
        ).fetchone()
        if order is None:
            raise HTTPException(status_code=404, detail="Đơn hàng không tồn tại")

        current = order._mapping["status"]
        if current == data.status:
            od = row_to_dict(order)
            od["created_at"] = od["created_at"].isoformat()
            od["lines"] = []
            return od

        lines = conn.execute(
            select(order_lines).where(order_lines.c.order_id == order_id)
        ).fetchall()

        # Vào Cancelled: hoàn lại tồn kho
        # Ra khỏi Cancelled: trừ lại tồn kho
        becoming_cancelled = data.status == "Cancelled" and current != "Cancelled"
        leaving_cancelled = current == "Cancelled" and data.status != "Cancelled"

        if becoming_cancelled or leaving_cancelled:
            for line in lines:
                line_d = row_to_dict(line)
                p = conn.execute(
                    select(products).where(products.c.id == line_d["product_id"])
                ).fetchone()
                if p is None:
                    continue
                delta = line_d["quantity"] if becoming_cancelled else -line_d["quantity"]
                new_stock = max(p._mapping["stock"] + delta, 0)
                conn.execute(
                    update(products)
                    .where(products.c.id == line_d["product_id"])
                    .values(stock=new_stock)
                )

        conn.execute(
            update(orders).where(orders.c.id == order_id).values(status=data.status)
        )
        conn.commit()

        order = conn.execute(
            select(orders).where(orders.c.id == order_id)
        ).fetchone()
    od = row_to_dict(order)
    od["created_at"] = od["created_at"].isoformat()
    return od
