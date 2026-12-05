from sqlalchemy import (
    Table, Column, String, Integer, Text, DateTime,
    ForeignKey, MetaData
)
from datetime import datetime, timezone

metadata = MetaData()

categories = Table(
    "categories",
    metadata,
    Column("slug", String(50), primary_key=True),
    Column("name", String(100), nullable=False),
)

grades = Table(
    "grades",
    metadata,
    Column("code", String(10), primary_key=True),
    Column("name", String(50), nullable=False),
)

products = Table(
    "products",
    metadata,
    Column("id", String(10), primary_key=True),
    Column("name", String(200), nullable=False),
    Column("category", String(50), ForeignKey("categories.slug"), nullable=False),
    Column("grade", String(10), ForeignKey("grades.code"), nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("image", String(300), nullable=True),
    Column("description", Text, nullable=True),
)

orders = Table(
    "orders",
    metadata,
    Column("id", String(20), primary_key=True),
    Column("customer_name", String(200), nullable=False),
    Column("customer_phone", String(20), nullable=False),
    Column("customer_email", String(200), nullable=False),
    Column("customer_address", Text, nullable=False),
    Column("subtotal", Integer, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String(20), nullable=False, default="New"),
    Column("created_at", DateTime, nullable=False),
)

order_lines = Table(
    "order_lines",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", String(20), ForeignKey("orders.id"), nullable=False),
    Column("product_id", String(10), ForeignKey("products.id"), nullable=False),
    Column("product_name", String(200), nullable=False),
    Column("unit_price", Integer, nullable=False),
    Column("quantity", Integer, nullable=False),
)


def create_tables(engine):
    metadata.create_all(engine)
