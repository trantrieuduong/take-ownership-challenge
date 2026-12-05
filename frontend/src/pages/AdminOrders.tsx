import { useEffect, useState } from "react";
import { getOrders, Order } from "../api";
import { MoneyDisplay } from "../components/MoneyDisplay";

const STATUS_COLORS: Record<string, string> = {
  New: "#118AB2",
  Shipping: "#FFC145",
  Completed: "#06D6A0",
  Cancelled: "#EF476F",
};

const STATUS_LABELS: Record<string, string> = {
  New: "Mới",
  Shipping: "Đang giao",
  Completed: "Hoàn tất",
  Cancelled: "Đã hủy",
};

export function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrders().then(setOrders).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: "40px", textAlign: "center" }}>Đang tải...</div>;

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "24px 16px" }}>
      <h1 style={{ fontSize: "1.4rem", fontWeight: 700, marginBottom: "20px" }}>Quản lý đơn hàng</h1>

      {orders.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#888" }}>Chưa có đơn hàng nào.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {orders.map((order) => (
            <div
              key={order.id}
              data-testid="order-row"
              style={{
                background: "white",
                borderRadius: "var(--radius)",
                padding: "16px 20px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "8px" }}>
                <div>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontWeight: 600,
                      fontSize: "0.95rem",
                    }}
                  >
                    {order.id}
                  </span>
                  <div style={{ fontSize: "0.82rem", color: "#666", marginTop: "2px" }}>
                    {new Date(order.created_at).toLocaleString("vi-VN")}
                  </div>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div style={{ marginTop: "10px", fontSize: "0.9rem" }}>
                <strong>{order.customer_name}</strong>
                <span style={{ color: "#666", marginLeft: "8px" }}>{order.customer_phone}</span>
              </div>

              <div style={{ marginTop: "8px", fontSize: "0.85rem", color: "#555" }}>
                {order.lines.map((line) => (
                  <span key={line.id} style={{ marginRight: "12px" }}>
                    {line.product_name} × {line.quantity}
                  </span>
                ))}
              </div>

              <div style={{ marginTop: "10px", display: "flex", justifyContent: "flex-end" }}>
                <MoneyDisplay amount={order.total} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const color = STATUS_COLORS[status] ?? "#aaa";
  const label = STATUS_LABELS[status] ?? status;
  return (
    <span
      style={{
        background: color,
        color: ["New", "Shipping"].includes(status) ? (status === "Shipping" ? "#073B4C" : "white") : "white",
        padding: "3px 10px",
        borderRadius: "4px",
        fontSize: "0.8rem",
        fontWeight: 600,
      }}
    >
      {label}
    </span>
  );
}
