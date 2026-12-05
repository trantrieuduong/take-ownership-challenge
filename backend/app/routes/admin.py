from fastapi import APIRouter
from sqlalchemy import select, func

from backend.app.db import get_engine
from backend.app.models import products, orders

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/overview")
def overview():
    engine = get_engine()
    with engine.connect() as conn:
        total_products = conn.execute(select(func.count()).select_from(products)).scalar() or 0
        out_of_stock = (
            conn.execute(
                select(func.count()).select_from(products).where(products.c.stock == 0)
            ).scalar()
            or 0
        )

        total_orders = conn.execute(select(func.count()).select_from(orders)).scalar() or 0

        status_rows = conn.execute(
            select(orders.c.status, func.count()).group_by(orders.c.status)
        ).fetchall()
        orders_by_status = {s: c for s, c in status_rows}

        # Doanh thu: tổng các đơn không bị hủy
        revenue = (
            conn.execute(
                select(func.coalesce(func.sum(orders.c.total), 0)).where(
                    orders.c.status != "Cancelled"
                )
            ).scalar()
            or 0
        )

    return {
        "total_products": total_products,
        "out_of_stock": out_of_stock,
        "total_orders": total_orders,
        "orders_by_status": {
            s: orders_by_status.get(s, 0)
            for s in ("New", "Shipping", "Completed", "Cancelled")
        },
        "revenue": revenue,
    }
