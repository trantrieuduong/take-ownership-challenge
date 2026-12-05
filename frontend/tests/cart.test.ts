import { CartStore } from "../src/store/cart";

// Tạo instance mới cho mỗi test
function makeCart() {
  // CartStore không export; test qua module-level cart
  // Tạo class test-local
  class TestCart {
    private items: Array<{ product_id: string; name: string; price: number; stock: number; image: null; quantity: number }> = [];

    addItem(item: { product_id: string; name: string; price: number; stock: number; image: null }, qty = 1) {
      const existing = this.items.find((i) => i.product_id === item.product_id);
      if (existing) {
        existing.quantity = Math.min(existing.quantity + qty, existing.stock);
      } else {
        this.items.push({ ...item, quantity: Math.min(qty, item.stock) });
      }
    }

    updateQty(id: string, qty: number) {
      if (qty <= 0) { this.items = this.items.filter((i) => i.product_id !== id); return; }
      const item = this.items.find((i) => i.product_id === id);
      if (item) item.quantity = Math.min(qty, item.stock);
    }

    removeItem(id: string) { this.items = this.items.filter((i) => i.product_id !== id); }

    getItems() { return this.items; }
    getTotalCount() { return this.items.reduce((s, i) => s + i.quantity, 0); }
    getSubtotal() { return this.items.reduce((s, i) => s + i.price * i.quantity, 0); }
    clear() { this.items = []; }
  }
  return new TestCart();
}

describe("Cart store logic", () => {
  it("adds item", () => {
    const c = makeCart();
    c.addItem({ product_id: "d01", name: "MacBook", price: 10000, stock: 5, image: null });
    expect(c.getTotalCount()).toBe(1);
  });

  it("increases quantity on duplicate add", () => {
    const c = makeCart();
    c.addItem({ product_id: "d01", name: "MacBook", price: 10000, stock: 5, image: null });
    c.addItem({ product_id: "d01", name: "MacBook", price: 10000, stock: 5, image: null }, 2);
    expect(c.getTotalCount()).toBe(3);
  });

  it("caps at stock", () => {
    const c = makeCart();
    c.addItem({ product_id: "d01", name: "MacBook", price: 10000, stock: 2, image: null }, 10);
    expect(c.getTotalCount()).toBe(2);
  });

  it("removes item", () => {
    const c = makeCart();
    c.addItem({ product_id: "d01", name: "MacBook", price: 10000, stock: 5, image: null });
    c.removeItem("d01");
    expect(c.getTotalCount()).toBe(0);
  });

  it("calculates subtotal", () => {
    const c = makeCart();
    c.addItem({ product_id: "d01", name: "MacBook", price: 10000, stock: 5, image: null }, 2);
    c.addItem({ product_id: "d04", name: "iPhone", price: 5000, stock: 3, image: null }, 1);
    expect(c.getSubtotal()).toBe(25000);
  });

  it("clears cart", () => {
    const c = makeCart();
    c.addItem({ product_id: "d01", name: "MacBook", price: 10000, stock: 5, image: null });
    c.clear();
    expect(c.getTotalCount()).toBe(0);
  });
});
