import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminOverview, getOrders, AdminOverview as Overview, Order } from "../api";
import { MoneyDisplay } from "../components/MoneyDisplay";

const STATUS_LABELS: Record<string, string> = {
  New: "Mới",
  Shipping: "Đang giao",
  Completed: "Hoàn tất",
  Cancelled: "Đã hủy",
};

export function AdminOverview() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [recent, setRecent] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAdminOverview(), getOrders()]).then(([ov, orders]) => {
      setOverview(ov);
      setRecent(orders.slice(0, 5));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: "40px", textAlign: "center" }}>Đang tải...</div>;
  if (!overview) return null;

  const cards = [
    { label: "Sản phẩm", value: String(overview.total_products), sub: `${overview.out_of_stock} hết hàng` },
    { label: "Đơn hàng", value: String(overview.total_orders), sub: "" },
    { label: "Doanh thu", value: <MoneyDisplay amount={overview.revenue} />, sub: "chưa tính đơn hủy" },
  ];

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "24px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h1 style={{ fontSize: "1.4rem", fontWeight: 700 }}>Tổng quan</h1>
          <div style={{ display: "flex", gap: "10px" }}>
            <Link to="/admin/products" style={{
              background: "var(--color-primary)",
              color: "var(--color-midnight)",
              borderRadius: "var(--radius)",
              padding: "8px 16px",
              fontWeight: 600,
              fontSize: "0.85rem",
            }}>
              Sản phẩm
            </Link>
            <Link to="/admin/orders" style={{
              background: "var(--color-primary)",
              color: "var(--color-midnight)",
              borderRadius: "var(--radius)",
              padding: "8px 16px",
              fontWeight: 600,
              fontSize: "0.85rem",
            }}>
              Đơn hàng
            </Link>
          </div>
        </div>

      {/* Thẻ số liệu */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "24px" }}>
        {cards.map((c) => (
          <div
            key={c.label}
            data-testid={`overview-card-${c.label}`}
            style={{ background: "white", borderRadius: "var(--radius-lg)", padding: "18px 20px" }}
          >
            <div style={{ fontSize: "0.8rem", color: "#666", marginBottom: "6px" }}>{c.label}</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 700 }}>{c.value}</div>
            {c.sub && <div style={{ fontSize: "0.78rem", color: "#888", marginTop: "4px" }}>{c.sub}</div>}
          </div>
        ))}
      </div>

      {/* Đơn theo trạng thái */}
      <div
        data-testid="overview-statuses"
        style={{ background: "white", borderRadius: "var(--radius-lg)", padding: "18px 20px", marginBottom: "24px" }}
      >
        <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "12px" }}>Đơn hàng theo trạng thái</h2>
        <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
          {Object.entries(overview.orders_by_status).map(([s, count]) => (
            <div key={s} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "1.4rem", fontWeight: 700, fontFamily: "var(--font-mono)" }}>{count}</div>
              <div style={{ fontSize: "0.8rem", color: "#666" }}>{STATUS_LABELS[s] ?? s}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Đơn mới nhất */}
      <div style={{ background: "white", borderRadius: "var(--radius-lg)", padding: "18px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700 }}>Đơn hàng mới nhất</h2>
          <Link to="/admin/orders" style={{ fontSize: "0.85rem", color: "var(--color-info)" }}>Xem tất cả →</Link>
        </div>
        {recent.length === 0 ? (
          <div style={{ color: "#888", fontSize: "0.9rem" }}>Chưa có đơn hàng nào.</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              {recent.map((o) => (
                <tr key={o.id} style={{ borderBottom: "1px solid #f5f5f5" }}>
                  <td style={{ padding: "10px 6px", fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>{o.id}</td>
                  <td style={{ padding: "10px 6px", fontSize: "0.88rem" }}>{o.customer_name}</td>
                  <td style={{ padding: "10px 6px", fontSize: "0.8rem", color: "#666" }}>{STATUS_LABELS[o.status] ?? o.status}</td>
                  <td style={{ padding: "10px 6px", textAlign: "right" }}><MoneyDisplay amount={o.total} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
