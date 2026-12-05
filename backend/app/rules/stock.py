"""
Quy tắc kiểm tra tồn kho.
"""


def can_purchase(stock: int, quantity: int) -> bool:
    """Kiểm tra xem có thể mua số lượng yêu cầu không."""
    return stock > 0 and quantity > 0 and quantity <= stock


def validate_cart_items(items: list[dict]) -> list[str]:
    """
    Kiểm tra danh sách cart items.
    items: list of {"product_id", "name", "stock", "quantity"}
    Trả về list lỗi (rỗng = hợp lệ).
    """
    errors = []
    for item in items:
        stock = item["stock"]
        qty = item["quantity"]
        name = item.get("name", item["product_id"])

        if stock == 0:
            errors.append(f"'{name}' đã hết hàng.")
        elif qty <= 0:
            errors.append(f"'{name}': số lượng phải lớn hơn 0.")
        elif qty > stock:
            errors.append(f"'{name}': chỉ còn {stock} sản phẩm trong kho.")

    return errors
