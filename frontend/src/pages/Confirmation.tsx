import { useParams, useLocation, useNavigate } from "react-router-dom";
import { MoneyDisplay } from "../components/MoneyDisplay";

export function Confirmation() {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { total?: number; subtotal?: number; shipping_fee?: number } | null;

  return (
    <div style={{ maxWidth: "500px", margin: "60px auto", padding: "0 16px", textAlign: "center" }}>
      <div
        style={{
          background: "white",
          borderRadius: "var(--radius-lg)",
          padding: "40px 32px",
        }}
      >
        <div
          style={{
            width: "60px",
            height: "60px",
            background: "var(--color-primary)",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
            fontSize: "1.8rem",
            color: "var(--color-midnight)",
            fontWeight: 700,
          }}
        >
          ✓
        </div>
        <h1 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "8px" }}>
          Đặt hàng thành công!
        </h1>
        <p style={{ color: "#666", marginBottom: "20px" }}>
          Chúng tôi đã nhận được đơn hàng của bạn.
        </p>

        <div
          style={{
            background: "var(--color-bg)",
            borderRadius: "var(--radius)",
            padding: "16px",
            marginBottom: "24px",
            textAlign: "left",
          }}
        >
          <div style={{ marginBottom: "8px" }}>
            <span style={{ fontSize: "0.85rem", color: "#666" }}>Mã đơn hàng</span>
            <div
              data-testid="order-code"
              style={{ fontFamily: "var(--font-mono)", fontWeight: 600, fontSize: "1rem" }}
            >
              {orderId}
            </div>
          </div>
          {state?.total !== undefined && (
            <div>
              <span style={{ fontSize: "0.85rem", color: "#666" }}>Tổng thanh toán</span>
              <div style={{ fontWeight: 700, fontSize: "1.1rem" }}>
                <MoneyDisplay amount={state.total} />
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => navigate("/")}
          style={{
            width: "100%",
            background: "var(--color-primary)",
            color: "var(--color-midnight)",
            border: "none",
            borderRadius: "var(--radius)",
            padding: "12px",
            fontWeight: 600,
            fontSize: "0.95rem",
            cursor: "pointer",
          }}
        >
          Tiếp tục mua hàng
        </button>
      </div>
    </div>
  );
}
