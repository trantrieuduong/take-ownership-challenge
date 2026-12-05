"""Tests cho quy tắc kiểm tra tồn kho."""
import pytest
from backend.app.rules.stock import can_purchase, validate_cart_items


class TestCanPurchase:
    def test_can_buy_within_stock(self):
        assert can_purchase(5, 3) is True

    def test_can_buy_exact_stock(self):
        assert can_purchase(5, 5) is True

    def test_cannot_buy_over_stock(self):
        assert can_purchase(5, 6) is False

    def test_cannot_buy_zero_stock(self):
        assert can_purchase(0, 1) is False

    def test_cannot_buy_zero_quantity(self):
        assert can_purchase(5, 0) is False

    def test_cannot_buy_negative_quantity(self):
        assert can_purchase(5, -1) is False

    def test_single_stock_buy_one(self):
        assert can_purchase(1, 1) is True


class TestValidateCartItems:
    def test_valid_items(self):
        items = [
            {"product_id": "d01", "name": "MacBook", "stock": 4, "quantity": 2},
            {"product_id": "d04", "name": "iPhone", "stock": 3, "quantity": 1},
        ]
        errors = validate_cart_items(items)
        assert errors == []

    def test_out_of_stock(self):
        items = [{"product_id": "d03", "name": "Dell XPS", "stock": 0, "quantity": 1}]
        errors = validate_cart_items(items)
        assert len(errors) == 1
        assert "hết hàng" in errors[0]

    def test_exceeds_stock(self):
        items = [{"product_id": "d01", "name": "MacBook", "stock": 4, "quantity": 10}]
        errors = validate_cart_items(items)
        assert len(errors) == 1
        assert "4" in errors[0]

    def test_multiple_errors(self):
        items = [
            {"product_id": "d03", "name": "Dell XPS", "stock": 0, "quantity": 1},
            {"product_id": "d01", "name": "MacBook", "stock": 4, "quantity": 10},
        ]
        errors = validate_cart_items(items)
        assert len(errors) == 2

    def test_empty_cart(self):
        assert validate_cart_items([]) == []
