import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProduct, Product } from "../api";
import { GradeBadge, gradeLabel } from "../components/GradeBadge";
import { BatteryBar } from "../components/BatteryBar";
import { MoneyDisplay } from "../components/MoneyDisplay";
import { cart } from "../store/cart";

export function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!id) return;
    getProduct(id)
      .then(setProduct)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div style={{ padding: "40px", textAlign: "center" }}>Đang tải...</div>;
  if (!product) return <div style={{ padding: "40px", textAlign: "center" }}>Không tìm thấy sản phẩm.</div>;

  const soldOut = product.stock === 0;

  const handleAddToCart = () => {
    cart.addItem(
      {
        product_id: product.id,
        name: product.name,
        price: product.price,
        stock: product.stock,
        image: product.image,
      },
      qty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "32px 16px" }}>
      <button
        onClick={() => navigate(-1)}
        style={{
          background: "none",
          border: "none",
          color: "var(--color-info)",
          cursor: "pointer",
          marginBottom: "24px",
          fontSize: "0.9rem",
        }}
      >
        &larr; Quay lại
      </button>

      <div style={{ display: "flex", gap: "32px", flexWrap: "wrap" }}>
        {/* Image */}
        <div
          style={{
            flex: "0 0 360px",
            maxWidth: "100%",
            borderRadius: "var(--radius-lg)",
            overflow: "hidden",
            background: "#f5f5f5",
          }}
        >
          {product.image ? (
            <img
              src={`/images/${product.image.replace("images/", "")}`}
              alt={product.name}
              style={{ width: "100%", height: "280px", objectFit: "cover" }}
            />
          ) : (
            <div style={{ height: "280px", display: "flex", alignItems: "center", justifyContent: "center", color: "#aaa" }}>
              Chưa có ảnh
            </div>
          )}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: "260px" }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "12px" }}>
            {product.name}
          </h1>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
            <GradeBadge grade={product.grade} />
            <span style={{ fontSize: "0.9rem", color: "#555" }}>
              {gradeLabel(product.grade)}
            </span>
          </div>

          {product.battery !== null && (
            <div style={{ marginBottom: "16px" }}>
              <div style={{ fontSize: "0.85rem", marginBottom: "6px", color: "#555" }}>
                Sức khỏe pin
              </div>
              <BatteryBar value={product.battery} />
            </div>
          )}

          <div style={{ fontSize: "0.9rem", color: "#555", marginBottom: "8px" }}>
            Tồn kho:{" "}
            <strong style={{ color: soldOut ? "var(--color-alert)" : "inherit" }}>
              {soldOut ? "Hết hàng" : `${product.stock} sản phẩm`}
            </strong>
          </div>

          <div style={{ marginBottom: "24px" }}>
            <MoneyDisplay
              amount={product.price}
              className="price-large"
            />
          </div>

          {product.description && (
            <p style={{ fontSize: "0.9rem", color: "#444", marginBottom: "24px", lineHeight: 1.6 }}>
              {product.description}
            </p>
          )}

          {!soldOut && (
            <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  data-testid="qty-decrease"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  style={qtyBtnStyle}
                >
                  −
                </button>
                <span
                  data-testid="qty-value"
                  style={{ fontFamily: "var(--font-mono)", minWidth: "32px", textAlign: "center" }}
                >
                  {qty}
                </span>
                <button
                  data-testid="qty-increase"
                  onClick={() => setQty(Math.min(product.stock, qty + 1))}
                  style={qtyBtnStyle}
                >
                  +
                </button>
              </div>

              <button
                data-testid="add-to-cart"
                onClick={handleAddToCart}
                disabled={soldOut}
                style={{
                  background: added ? "var(--color-primary-dark)" : "var(--color-primary)",
                  color: "var(--color-midnight)",
                  border: "none",
                  borderRadius: "var(--radius)",
                  padding: "10px 24px",
                  fontWeight: 600,
                  fontSize: "0.95rem",
                  flex: 1,
                }}
              >
                {added ? "Đã thêm vào giỏ!" : "Thêm vào giỏ"}
              </button>
            </div>
          )}

          {soldOut && (
            <div
              style={{
                background: "#fce4ec",
                color: "var(--color-alert)",
                padding: "12px",
                borderRadius: "var(--radius)",
                fontWeight: 600,
                textAlign: "center",
              }}
            >
              Sản phẩm đã hết hàng
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const qtyBtnStyle: React.CSSProperties = {
  width: "32px",
  height: "32px",
  border: "1px solid #cdd8db",
  borderRadius: "var(--radius)",
  background: "white",
  fontSize: "1.1rem",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
};
