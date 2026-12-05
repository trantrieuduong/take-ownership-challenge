import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cart } from "../store/cart";

export function Header() {
  const [count, setCount] = useState(cart.getTotalCount());
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = cart.subscribe(() => setCount(cart.getTotalCount()));
    return unsub;
  }, []);

  return (
    <header
      style={{
        background: "var(--color-midnight)",
        color: "var(--color-sea-mist)",
        padding: "0 24px",
        height: "60px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      <span className="xmas-lights" aria-hidden="true" />
      <Link
        to="/"
        style={{
          fontWeight: 700,
          fontSize: "1.2rem",
          color: "var(--color-primary)",
          letterSpacing: "-0.02em",
        }}
      >
        Take Ownership
        <span className="xmas-hat" aria-hidden="true" />
      </Link>

      <nav style={{ display: "flex", gap: "24px", alignItems: "center" }}>
        <Link to="/" style={{ color: "var(--color-sea-mist)", fontSize: "0.9rem" }}>
          Cửa hàng
        </Link>
        <Link to="/lookup" style={{ color: "var(--color-sea-mist)", fontSize: "0.9rem" }}>
          Tra cứu đơn
        </Link>
        <Link to="/admin" style={{ color: "var(--color-sea-mist)", fontSize: "0.9rem" }}>
          Admin
        </Link>
        <button
          data-testid="cart-button"
          onClick={() => navigate("/cart")}
          style={{
            background: "var(--color-primary)",
            color: "var(--color-midnight)",
            border: "none",
            borderRadius: "var(--radius)",
            padding: "8px 16px",
            fontWeight: 600,
            fontSize: "0.9rem",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          Giỏ hàng 🎁
          {count > 0 && (
            <span
              data-testid="cart-count"
              style={{
                background: "var(--color-midnight)",
                color: "var(--color-primary)",
                borderRadius: "50%",
                width: "22px",
                height: "22px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.75rem",
                fontWeight: 700,
                fontFamily: "var(--font-mono)",
              }}
            >
              {count}
            </span>
          )}
        </button>
      </nav>
    </header>
  );
}
