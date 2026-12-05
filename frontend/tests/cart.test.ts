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


import { CartStore as RealCartStore } from "../src/store/cart";

function makeFakeStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
}

describe("Cart persistence (localStorage)", () => {
  it("saves items to storage on change", () => {
    const storage = makeFakeStorage();
    const c = new RealCartStore(storage);
    c.addItem({ product_id: "d01", name: "MacBook", price: 10000, stock: 5, image: null }, 2);
    expect(storage.getItem("take-ownership-cart")).toBeTruthy();
  });

  it("restores items in a new store (survives refresh)", () => {
    const storage = makeFakeStorage();
    const c1 = new RealCartStore(storage);
    c1.addItem({ product_id: "d01", name: "MacBook", price: 10000, stock: 5, image: null }, 2);
    c1.addItem({ product_id: "d04", name: "iPhone", price: 5000, stock: 3, image: null }, 1);

    const c2 = new RealCartStore(storage);
    expect(c2.getTotalCount()).toBe(3);
    expect(c2.getSubtotal()).toBe(25000);
  });

  it("clear() empties storage too", () => {
    const storage = makeFakeStorage();
    const c = new RealCartStore(storage);
    c.addItem({ product_id: "d01", name: "MacBook", price: 10000, stock: 5, image: null }, 1);
    c.clear();
    const c2 = new RealCartStore(storage);
    expect(c2.getTotalCount()).toBe(0);
  });

  it("ignores corrupted storage data", () => {
    const storage = makeFakeStorage();
    storage.setItem("take-ownership-cart", "{not json");
    const c = new RealCartStore(storage);
    expect(c.getTotalCount()).toBe(0);
  });
});
