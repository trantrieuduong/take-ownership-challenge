import { useState } from "react";
import { getOrder, Order } from "../api";
import { MoneyDisplay } from "../components/MoneyDisplay";

const STATUS_LABELS: Record<string, string> = {
  New: "Mới",
  Shipping: "Đang giao",
  Completed: "Hoàn tất",
  Cancelled: "Đã hủy",
};

export function OrderLookup() {
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = query.trim();
    if (!id) return;
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      setOrder(await getOrder(id));
    } catch {
      setError(`Không tìm thấy đơn hàng "${id}". Kiểm tra lại mã đơn (VD: ORD-1A2B3C4D).`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "640px", margin: "0 auto", padding: "32px 16px" }}>
      <h1 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: "8px" }}>Tra cứu đơn hàng</h1>
      <p style={{ color: "#666", fontSize: "0.9rem", marginBottom: "16px" }}>
        Nhập mã đơn hàng bạn nhận được sau khi đặt mua.
      </p>

      <form onSubmit={search} style={{ display: "flex", gap: "10px" }}>
        <input
          data-testid="order-lookup-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ORD-..."
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: "var(--radius)",
            border: "1px solid #cdd8db",
            fontSize: "0.9rem",
            fontFamily: "var(--font-mono)",
          }}
        />
        <button
          data-testid="order-lookup-button"
          type="submit"
          disabled={loading}
          style={{
            background: "var(--color-primary)",
            color: "var(--color-midnight)",
            border: "none",
            borderRadius: "var(--radius)",
            padding: "10px 18px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {loading ? "Đang tìm..." : "Tìm"}
        </button>
      </form>

      {error && (
        <div data-testid="order-lookup-error" style={{ marginTop: "16px", color: "var(--color-alert)", fontSize: "0.9rem" }}>
          {error}
        </div>
      )}

      {order && (
        <div
          data-testid="order-lookup-result"
          style={{
            background: "white",
            borderRadius: "var(--radius-lg)",
            padding: "20px",
            marginTop: "16px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>{order.id}</span>
            <span
              style={{
                background: order.status === "Cancelled" ? "var(--color-alert)" : "var(--color-info)",
                color: "white",
                padding: "3px 10px",
                borderRadius: "4px",
                fontSize: "0.8rem",
                fontWeight: 600,
              }}
            >
              {STATUS_LABELS[order.status] ?? order.status}
            </span>
          </div>

          <div style={{ marginTop: "12px", fontSize: "0.88rem", color: "#444", lineHeight: 1.7 }}>
            <div><strong>Người mua:</strong> {order.customer_name}</div>
            <div><strong>Điện thoại:</strong> {order.customer_phone}</div>
            <div><strong>Địa chỉ:</strong> {order.customer_address}</div>
            <div><strong>Ngày đặt:</strong> {new Date(order.created_at).toLocaleString("vi-VN")}</div>
          </div>

          <div style={{ marginTop: "12px", borderTop: "1px solid #eee", paddingTop: "12px" }}>
            {order.lines.map((line) => (
              <div key={line.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", padding: "4px 0" }}>
                <span>{line.product_name} × {line.quantity}</span>
                <MoneyDisplay amount={line.unit_price * line.quantity} />
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", padding: "4px 0", color: "#666" }}>
              <span>Phí giao hàng</span>
              <MoneyDisplay amount={order.shipping_fee} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, padding: "8px 0 0", borderTop: "1px solid #eee", marginTop: "8px" }}>
              <span>Tổng cộng</span>
              <MoneyDisplay amount={order.total} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
