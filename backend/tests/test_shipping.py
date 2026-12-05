"""Tests cho quy tắc tính phí ship."""
import pytest
from backend.app.rules.shipping import calculate_shipping, calculate_total, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE


class TestCalculateShipping:
    def test_free_shipping_at_threshold(self):
        assert calculate_shipping(FREE_SHIPPING_THRESHOLD) == 0

    def test_free_shipping_above_threshold(self):
        assert calculate_shipping(1_000_000) == 0

    def test_paid_shipping_below_threshold(self):
        assert calculate_shipping(FREE_SHIPPING_THRESHOLD - 1) == SHIPPING_FEE

    def test_paid_shipping_zero(self):
        assert calculate_shipping(0) == SHIPPING_FEE

    def test_paid_shipping_small_order(self):
        assert calculate_shipping(100_000) == SHIPPING_FEE

    def test_exact_499999(self):
        assert calculate_shipping(499_999) == SHIPPING_FEE

    def test_exact_500000(self):
        assert calculate_shipping(500_000) == 0


class TestCalculateTotal:
    def test_total_with_shipping(self):
        result = calculate_total(200_000)
        assert result["subtotal"] == 200_000
        assert result["shipping_fee"] == SHIPPING_FEE
        assert result["total"] == 200_000 + SHIPPING_FEE

    def test_total_free_shipping(self):
        result = calculate_total(600_000)
        assert result["subtotal"] == 600_000
        assert result["shipping_fee"] == 0
        assert result["total"] == 600_000

    def test_total_at_threshold(self):
        result = calculate_total(500_000)
        assert result["shipping_fee"] == 0
        assert result["total"] == 500_000
