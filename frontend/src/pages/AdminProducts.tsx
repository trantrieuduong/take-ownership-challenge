import { useEffect, useState } from "react";
import { getProducts, getCategories, getGrades, createProduct, updateProduct, deleteProduct, Product, Category, Grade } from "../api";
import { GradeBadge } from "../components/GradeBadge";
import { MoneyDisplay } from "../components/MoneyDisplay";

const SEED_IMAGES = [
  "images/macbook-air-m1.jpg",
  "images/thinkpad-t14.jpg",
  "images/dell-xps-13.jpg",
  "images/iphone-13-pro.jpg",
  "images/pixel-6.jpg",
  "images/fairphone-4.jpg",
  "images/ipad-9th-generation.jpg",
  "images/galaxy-tab-s8-ultra.jpg",
  "images/usb-c-charger-20w.jpg",
  "images/airpods-pro.jpg",
];

interface FormState {
  name: string;
  category: string;
  grade: string;
  battery: string;
  price: string;
  stock: string;
  image: string;
  description: string;
}

const emptyForm = (): FormState => ({
  name: "",
  category: "",
  grade: "",
  battery: "",
  price: "",
  stock: "",
  image: "",
  description: "",
});

export function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const refresh = () => getProducts().then(setProducts);

  useEffect(() => {
    refresh();
    getCategories().then(setCategories);
    getGrades().then(setGrades);
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm());
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      category: p.category,
      grade: p.grade,
      battery: p.battery !== null ? String(p.battery) : "",
      price: String(p.price),
      stock: String(p.stock),
      image: p.image ?? "",
      description: p.description ?? "",
    });
    setErrors({});
    setShowForm(true);
  };

  const validate = (): Partial<FormState> => {
    const e: Partial<FormState> = {};
    if (!form.name.trim()) e.name = "Bắt buộc";
    if (!form.category) e.category = "Bắt buộc";
    if (!form.grade) e.grade = "Bắt buộc";
    if (!form.price || isNaN(Number(form.price))) e.price = "Nhập số";
    if (!form.stock || isNaN(Number(form.stock))) e.stock = "Nhập số";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      category: form.category,
      grade: form.grade,
      battery: form.battery !== "" ? Number(form.battery) : null,
      price: Number(form.price),
      stock: Number(form.stock),
      image: form.image || null,
      description: form.description,
    };
    try {
      if (editing) {
        await updateProduct(editing.id, payload);
      } else {
        await createProduct(payload as Omit<Product, "id">);
      }
      setShowForm(false);
      refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Product) => {
    if (!window.confirm(`Xóa "${p.name}"?`)) return;
    setDeletingId(p.id);
    try {
      await deleteProduct(p.id);
      refresh();
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      window.alert(detail ?? "Không xóa được sản phẩm");
    } finally {
      setDeletingId(null);
    }
  };

  const setField = (k: keyof FormState, v: string) => {
    setForm((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
  };

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "24px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h1 style={{ fontSize: "1.4rem", fontWeight: 700 }}>Quản lý sản phẩm</h1>
        <button data-testid="add-product-button" onClick={openAdd} style={btnPrimary}>
          + Thêm sản phẩm
        </button>
      </div>

      <div style={{ background: "white", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "var(--color-bg)", borderBottom: "1px solid #eee" }}>
              <Th>Sản phẩm</Th>
              <Th>Danh mục</Th>
              <Th>Tình trạng</Th>
              <Th>Pin</Th>
              <Th>Giá</Th>
              <Th>Tồn kho</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} style={{ borderBottom: "1px solid #f5f5f5" }}>
                <td style={tdStyle}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    {p.image && (
                      <img
                        src={`/images/${p.image.replace("images/", "")}`}
                        alt=""
                        style={{ width: "40px", height: "40px", objectFit: "cover", borderRadius: "4px" }}
                      />
                    )}
                    <span style={{ fontWeight: 500, fontSize: "0.9rem" }}>{p.name}</span>
                  </div>
                </td>
                <td style={tdStyle}>{p.category}</td>
                <td style={tdStyle}><GradeBadge grade={p.grade} /></td>
                <td style={tdStyle}>
                  {p.battery !== null ? (
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>{p.battery}%</span>
                  ) : "—"}
                </td>
                <td style={tdStyle}><MoneyDisplay amount={p.price} /></td>
                <td style={tdStyle}>
                  <span style={{ fontFamily: "var(--font-mono)", color: p.stock === 0 ? "var(--color-alert)" : "inherit" }}>
                    {p.stock}
                  </span>
                </td>
                <td style={tdStyle}>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      data-testid="edit-product-button"
                      onClick={() => openEdit(p)}
                      style={btnSmall}
                    >
                      Sửa
                    </button>
                    <button
                      data-testid="delete-product-button"
                      onClick={() => handleDelete(p)}
                      disabled={deletingId === p.id}
                      style={{ ...btnSmall, background: "var(--color-alert)" }}
                    >
                      {deletingId === p.id ? "Đang xóa..." : "Xóa"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Form modal */}
      {showForm && (
        <div
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 200, padding: "16px",
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}
        >
          <div
            style={{
              background: "white", borderRadius: "var(--radius-lg)",
              padding: "28px", width: "100%", maxWidth: "520px",
              maxHeight: "90vh", overflowY: "auto",
            }}
          >
            <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "20px" }}>
              {editing ? "Sửa sản phẩm" : "Thêm sản phẩm mới"}
            </h2>
            <form onSubmit={handleSubmit} noValidate>
              <FormField label="Tên sản phẩm" error={errors.name}>
                <input data-testid="product-name" value={form.name} onChange={(e) => setField("name", e.target.value)} style={inputStyle(!!errors.name)} />
              </FormField>
              <FormField label="Danh mục" error={errors.category}>
                <select data-testid="product-category" value={form.category} onChange={(e) => setField("category", e.target.value)} style={inputStyle(!!errors.category)}>
                  <option value="">— Chọn —</option>
                  {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </FormField>
              <FormField label="Tình trạng" error={errors.grade}>
                <select data-testid="product-grade" value={form.grade} onChange={(e) => setField("grade", e.target.value)} style={inputStyle(!!errors.grade)}>
                  <option value="">— Chọn —</option>
                  {grades.map((g) => <option key={g.code} value={g.code}>{g.code} — {g.name}</option>)}
                </select>
              </FormField>
              <FormField label="Pin (%) - bỏ trống nếu là Phụ kiện">
                <input data-testid="product-battery" type="number" min="0" max="100" value={form.battery} onChange={(e) => setField("battery", e.target.value)} style={inputStyle(false)} />
              </FormField>
              <FormField label="Giá (VND)" error={errors.price}>
                <input data-testid="product-price" type="number" min="0" value={form.price} onChange={(e) => setField("price", e.target.value)} style={inputStyle(!!errors.price)} />
              </FormField>
              <FormField label="Tồn kho" error={errors.stock}>
                <input data-testid="product-stock" type="number" min="0" value={form.stock} onChange={(e) => setField("stock", e.target.value)} style={inputStyle(!!errors.stock)} />
              </FormField>
              <FormField label="Ảnh">
                <select data-testid="product-image" value={form.image} onChange={(e) => setField("image", e.target.value)} style={inputStyle(false)}>
                  <option value="">— Không có ảnh —</option>
                  {SEED_IMAGES.map((img) => (
                    <option key={img} value={img}>{img.replace("images/", "")}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Mô tả">
                <textarea data-testid="product-description" value={form.description} onChange={(e) => setField("description", e.target.value)} rows={3} style={{ ...inputStyle(false), resize: "vertical" }} />
              </FormField>

              <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                <button type="button" onClick={() => setShowForm(false)} style={{ ...btnPrimary, background: "#eee", color: "var(--color-midnight)", flex: 1 }}>
                  Hủy
                </button>
                <button data-testid="save-product-button" type="submit" disabled={saving} style={{ ...btnPrimary, flex: 1 }}>
                  {saving ? "Đang lưu..." : "Lưu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Th({ children }: { children?: React.ReactNode }) {
  return <th style={{ padding: "12px 14px", textAlign: "left", fontSize: "0.82rem", fontWeight: 600, color: "#666" }}>{children}</th>;
}

function FormField({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: "14px" }}>
      <label style={{ fontSize: "0.85rem", fontWeight: 500, display: "block", marginBottom: "4px" }}>{label}</label>
      {children}
      {error && <div style={{ color: "var(--color-alert)", fontSize: "0.78rem", marginTop: "2px" }}>{error}</div>}
    </div>
  );
}

const tdStyle: React.CSSProperties = { padding: "12px 14px", fontSize: "0.9rem" };

const inputStyle = (hasError: boolean): React.CSSProperties => ({
  width: "100%",
  padding: "8px 10px",
  borderRadius: "var(--radius)",
  border: `1px solid ${hasError ? "var(--color-alert)" : "#cdd8db"}`,
  fontSize: "0.9rem",
  background: "white",
});

const btnPrimary: React.CSSProperties = {
  background: "var(--color-primary)",
  color: "var(--color-midnight)",
  border: "none",
  borderRadius: "var(--radius)",
  padding: "10px 18px",
  fontWeight: 600,
  fontSize: "0.9rem",
  cursor: "pointer",
};

const btnSmall: React.CSSProperties = {
  background: "var(--color-info)",
  color: "white",
  border: "none",
  borderRadius: "4px",
  padding: "4px 10px",
  fontSize: "0.8rem",
  cursor: "pointer",
};
