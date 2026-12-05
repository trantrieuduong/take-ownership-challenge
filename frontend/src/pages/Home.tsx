import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts, getCategories, getGrades, Product, Category, Grade } from "../api";
import { GradeBadge } from "../components/GradeBadge";
import { MoneyDisplay } from "../components/MoneyDisplay";

export function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [grade, setGrade] = useState("");
  const [sort, setSort] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategories().then(setCategories);
    getGrades().then(setGrades);
  }, []);

  useEffect(() => {
    setLoading(true);
    getProducts({
      search: search || undefined,
      category: category || undefined,
      grade: grade || undefined,
      sort: sort ? sort.split(":")[0] : undefined,
      order: sort ? sort.split(":")[1] : undefined,
    })
      .then(setProducts)
      .finally(() => setLoading(false));
  }, [search, category, grade, sort]);

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "24px 16px" }}>
      {/* Filters */}
      <div
        style={{
          display: "flex",
          gap: "12px",
          marginBottom: "24px",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <input
          data-testid="search-input"
          type="text"
          placeholder="Tìm sản phẩm..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: "1",
            minWidth: "200px",
            padding: "10px 14px",
            borderRadius: "var(--radius)",
            border: "1px solid #cdd8db",
            fontSize: "0.9rem",
            background: "white",
          }}
        />
        <select
          data-testid="category-filter"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{
            padding: "10px 14px",
            borderRadius: "var(--radius)",
            border: "1px solid #cdd8db",
            fontSize: "0.9rem",
            background: "white",
            color: "var(--color-midnight)",
          }}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          data-testid="grade-filter"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          style={{
            padding: "10px 14px",
            borderRadius: "var(--radius)",
            border: "1px solid #cdd8db",
            fontSize: "0.9rem",
            background: "white",
            color: "var(--color-midnight)",
          }}
        >
          <option value="">Tất cả tình trạng</option>
          {grades.map((g) => (
            <option key={g.code} value={g.code}>
              {g.code} — {g.name}
            </option>
          ))}
        </select>
        <select
          data-testid="sort-select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          style={{
            padding: "10px 14px",
            borderRadius: "var(--radius)",
            border: "1px solid #cdd8db",
            fontSize: "0.9rem",
            background: "white",
            color: "var(--color-midnight)",
          }}
        >
          <option value="">Sắp xếp: mặc định</option>
          <option value="price:asc">Giá: thấp → cao</option>
          <option value="price:desc">Giá: cao → thấp</option>
          <option value="battery:desc">Pin: cao → thấp</option>
          <option value="battery:asc">Pin: thấp → cao</option>
        </select>
      </div>

      {/* Product grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#888" }}>Đang tải...</div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#888" }}>
          Không tìm thấy sản phẩm.
        </div>
      ) : (
        <div
          data-testid="product-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "20px",
          }}
        >
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProductCard({ product: p }: { product: Product }) {
  const soldOut = p.stock === 0;

  return (
    <Link
      to={`/products/${p.id}`}
      data-testid="product-card"
      className="gift-card"
      style={{
        background: "white",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        display: "block",
        opacity: soldOut ? 0.65 : 1,
        transition: "transform 0.15s",
      }}
    >
      <div style={{ position: "relative", paddingTop: "66%", background: "#f5f5f5" }}>
        {p.image ? (
          <img
            src={`/images/${p.image.replace("images/", "")}`}
            alt={p.name}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ) : (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#aaa",
              fontSize: "0.8rem",
            }}
          >
            Chưa có ảnh
          </div>
        )}
        {soldOut && (
          <div
            style={{
              position: "absolute",
              top: "8px",
              right: "8px",
              background: "var(--color-alert)",
              color: "white",
              padding: "2px 8px",
              borderRadius: "4px",
              fontSize: "0.75rem",
              fontWeight: 600,
            }}
          >
            Sold out
          </div>
        )}
      </div>
      <div style={{ padding: "12px 14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" }}>
          <span style={{ fontWeight: 600, fontSize: "0.95rem", lineHeight: 1.3 }}>{p.name}</span>
          <GradeBadge grade={p.grade} />
        </div>
        {p.battery !== null && (
          <div style={{ fontSize: "0.82rem", color: "#666", marginBottom: "6px" }}>
            Pin: <strong style={{ fontFamily: "var(--font-mono)" }}>{p.battery}%</strong>
          </div>
        )}
        <MoneyDisplay
          amount={p.price}
          className="price gift-tag"
        />
      </div>
    </Link>
  );
}
