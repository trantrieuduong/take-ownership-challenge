"""
Quy tắc tính phí ship.
Miễn phí khi subtotal >= 500_000 VND, ngược lại 30_000 VND.
"""

FREE_SHIPPING_THRESHOLD = 500_000
SHIPPING_FEE = 30_000


def calculate_shipping(subtotal: int) -> int:
    """Trả về phí ship (VND) dựa trên tổng tiền hàng."""
    if subtotal >= FREE_SHIPPING_THRESHOLD:
        return 0
    return SHIPPING_FEE


def calculate_total(subtotal: int) -> dict:
    """Trả về dict gồm shipping_fee và total."""
    shipping_fee = calculate_shipping(subtotal)
    return {
        "subtotal": subtotal,
        "shipping_fee": shipping_fee,
        "total": subtotal + shipping_fee,
    }
