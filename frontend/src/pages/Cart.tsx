import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { cart, CartItem } from "../store/cart";
import { MoneyDisplay } from "../components/MoneyDisplay";

const SHIPPING_FEE = 30_000;
const FREE_THRESHOLD = 500_000;

export function Cart() {
  const [items, setItems] = useState<CartItem[]>(cart.getItems());
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = cart.subscribe(() => setItems([...cart.getItems()]));
    return unsub;
  }, []);

  const subtotal = cart.getSubtotal();
  const shippingFee = subtotal >= FREE_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shippingFee;

  if (items.length === 0) {
    return (
      <div style={{ maxWidth: "700px", margin: "60px auto", padding: "0 16px", textAlign: "center" }}>
        <p style={{ fontSize: "1.1rem", marginBottom: "20px", color: "#666" }}>Giỏ hàng trống.</p>
        <button
          onClick={() => navigate("/")}
          style={btnPrimaryStyle}
        >
          Tiếp tục mua hàng
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "700px", margin: "0 auto", padding: "32px 16px" }}>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "24px" }}>Giỏ hàng</h1>

      <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "24px" }}>
        {items.map((item) => (
          <div
            key={item.product_id}
            data-testid="cart-item"
            style={{
              background: "white",
              borderRadius: "var(--radius)",
              padding: "14px",
              display: "flex",
              gap: "12px",
              alignItems: "center",
            }}
          >
            {item.image && (
              <img
                src={`/images/${item.image.replace("images/", "")}`}
                alt={item.name}
                style={{ width: "60px", height: "60px", objectFit: "cover", borderRadius: "6px" }}
              />
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: "0.95rem", marginBottom: "4px" }}>{item.name}</div>
              <MoneyDisplay amount={item.price} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <button
                data-testid="cart-qty-decrease"
                onClick={() => cart.updateQty(item.product_id, item.quantity - 1)}
                style={qtyBtnStyle}
              >
                −
              </button>
              <span style={{ fontFamily: "var(--font-mono)", minWidth: "24px", textAlign: "center" }}>
                {item.quantity}
              </span>
              <button
                data-testid="cart-qty-increase"
                onClick={() => cart.updateQty(item.product_id, item.quantity + 1)}
                style={qtyBtnStyle}
                disabled={item.quantity >= item.stock}
              >
                +
              </button>
            </div>
            <MoneyDisplay amount={item.price * item.quantity} />
            <button
              data-testid="cart-remove"
              onClick={() => cart.removeItem(item.product_id)}
              style={{ background: "none", border: "none", color: "var(--color-alert)", cursor: "pointer", fontSize: "1.2rem" }}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div
        style={{
          background: "white",
          borderRadius: "var(--radius)",
          padding: "16px",
          marginBottom: "16px",
        }}
      >
        <div style={summaryRow}>
          <span>Tạm tính</span>
          <MoneyDisplay amount={subtotal} />
        </div>
        <div style={summaryRow}>
          <span>Phí ship</span>
          {shippingFee === 0 ? (
            <span style={{ color: "var(--color-primary-dark)", fontWeight: 600 }}>Miễn phí</span>
          ) : (
            <MoneyDisplay amount={shippingFee} />
          )}
        </div>
        <div style={{ ...summaryRow, fontWeight: 700, fontSize: "1.1rem", paddingTop: "12px", borderTop: "1px solid #eee", marginTop: "8px" }}>
          <span>Tổng cộng</span>
          <MoneyDisplay amount={total} />
        </div>
      </div>

      <button
        data-testid="checkout-button"
        onClick={() => navigate("/checkout")}
        style={btnPrimaryStyle}
      >
        Tiến hành đặt hàng
      </button>
    </div>
  );
}

const summaryRow: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: "8px",
  fontSize: "0.95rem",
};

const btnPrimaryStyle: React.CSSProperties = {
  width: "100%",
  background: "var(--color-primary)",
  color: "var(--color-midnight)",
  border: "none",
  borderRadius: "var(--radius)",
  padding: "12px",
  fontWeight: 600,
  fontSize: "1rem",
  cursor: "pointer",
};

const qtyBtnStyle: React.CSSProperties = {
  width: "28px",
  height: "28px",
  border: "1px solid #cdd8db",
  borderRadius: "4px",
  background: "white",
  cursor: "pointer",
};
