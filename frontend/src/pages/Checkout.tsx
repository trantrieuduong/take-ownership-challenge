import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createOrder } from "../api";
import { cart } from "../store/cart";
import { MoneyDisplay } from "../components/MoneyDisplay";

const SHIPPING_FEE = 30_000;
const FREE_THRESHOLD = 500_000;

interface FormData {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
}

type FormErrors = Partial<Record<keyof FormData, string>>;

export function Checkout() {
  const navigate = useNavigate();
  const items = cart.getItems();
  const subtotal = cart.getSubtotal();
  const shippingFee = subtotal >= FREE_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shippingFee;

  const [form, setForm] = useState<FormData>({
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    customer_address: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  if (items.length === 0) {
    navigate("/cart");
    return null;
  }

  const validate = (): FormErrors => {
    const e: FormErrors = {};
    if (!form.customer_name.trim()) e.customer_name = "Vui lòng nhập họ tên.";
    if (!form.customer_phone.trim()) e.customer_phone = "Vui lòng nhập số điện thoại.";
    if (!form.customer_email.trim()) e.customer_email = "Vui lòng nhập email.";
    if (!form.customer_address.trim()) e.customer_address = "Vui lòng nhập địa chỉ.";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setSubmitting(true);

    try {
      const result = await createOrder({
        ...form,
        items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
      });
      cart.clear();
      navigate(`/confirmation/${result.id}`, { state: result });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ??
        "Đặt hàng thất bại. Vui lòng thử lại.";
      setServerError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const setField = (field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  return (
    <div style={{ maxWidth: "700px", margin: "0 auto", padding: "32px 16px" }}>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "24px" }}>Đặt hàng</h1>

      <form onSubmit={handleSubmit} noValidate>
        <div style={formSection}>
          <h2 style={sectionTitle}>Thông tin giao hàng</h2>

          <Field
            label="Họ tên"
            id="customer_name"
            value={form.customer_name}
            error={errors.customer_name}
            onChange={(v) => setField("customer_name", v)}
            testId="checkout-name"
          />
          <Field
            label="Số điện thoại"
            id="customer_phone"
            value={form.customer_phone}
            error={errors.customer_phone}
            onChange={(v) => setField("customer_phone", v)}
            testId="checkout-phone"
          />
          <Field
            label="Email"
            id="customer_email"
            type="email"
            value={form.customer_email}
            error={errors.customer_email}
            onChange={(v) => setField("customer_email", v)}
            testId="checkout-email"
          />
          <Field
            label="Địa chỉ"
            id="customer_address"
            value={form.customer_address}
            error={errors.customer_address}
            onChange={(v) => setField("customer_address", v)}
            testId="checkout-address"
            multiline
          />
        </div>

        {/* Order summary */}
        <div style={formSection}>
          <h2 style={sectionTitle}>Tóm tắt đơn hàng</h2>
          {items.map((item) => (
            <div key={item.product_id} style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "0.9rem" }}>
              <span>{item.name} × {item.quantity}</span>
              <MoneyDisplay amount={item.price * item.quantity} />
            </div>
          ))}
          <div style={{ borderTop: "1px solid #eee", marginTop: "12px", paddingTop: "12px" }}>
            <div style={summaryRow}>
              <span>Tạm tính</span>
              <MoneyDisplay amount={subtotal} />
            </div>
            <div style={summaryRow}>
              <span>Phí ship</span>
              {shippingFee === 0 ? (
                <span style={{ color: "var(--color-primary-dark)" }}>Miễn phí</span>
              ) : (
                <MoneyDisplay amount={shippingFee} />
              )}
            </div>
            <div style={{ ...summaryRow, fontWeight: 700, fontSize: "1.05rem" }}>
              <span>Tổng cộng</span>
              <MoneyDisplay amount={total} />
            </div>
          </div>
        </div>

        {serverError && (
          <div style={{ color: "var(--color-alert)", marginBottom: "16px", padding: "10px", background: "#fce4ec", borderRadius: "var(--radius)" }}>
            {serverError}
          </div>
        )}

        <button
          data-testid="place-order-button"
          type="submit"
          disabled={submitting}
          style={{
            width: "100%",
            background: submitting ? "#aaa" : "var(--color-primary)",
            color: "var(--color-midnight)",
            border: "none",
            borderRadius: "var(--radius)",
            padding: "14px",
            fontWeight: 600,
            fontSize: "1rem",
            cursor: submitting ? "not-allowed" : "pointer",
          }}
        >
          {submitting ? "Đang xử lý..." : "Xác nhận đặt hàng"}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  id,
  value,
  error,
  onChange,
  type = "text",
  testId,
  multiline,
}: {
  label: string;
  id: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
  type?: string;
  testId?: string;
  multiline?: boolean;
}) {
  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "var(--radius)",
    border: `1px solid ${error ? "var(--color-alert)" : "#cdd8db"}`,
    fontSize: "0.95rem",
    marginTop: "4px",
    background: "white",
  };

  return (
    <div style={{ marginBottom: "14px" }}>
      <label htmlFor={id} style={{ fontSize: "0.85rem", fontWeight: 500 }}>
        {label} <span style={{ color: "var(--color-alert)" }}>*</span>
      </label>
      {multiline ? (
        <textarea
          id={id}
          data-testid={testId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          style={{ ...inputStyle, resize: "vertical" }}
        />
      ) : (
        <input
          id={id}
          data-testid={testId}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={inputStyle}
        />
      )}
      {error && <div style={{ color: "var(--color-alert)", fontSize: "0.8rem", marginTop: "4px" }}>{error}</div>}
    </div>
  );
}

const formSection: React.CSSProperties = {
  background: "white",
  borderRadius: "var(--radius)",
  padding: "20px",
  marginBottom: "16px",
};

const sectionTitle: React.CSSProperties = {
  fontSize: "1rem",
  fontWeight: 600,
  marginBottom: "16px",
};

const summaryRow: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: "6px",
  fontSize: "0.9rem",
};
