export interface CartItem {
  product_id: string;
  name: string;
  price: number;
  stock: number;
  image: string | null;
  quantity: number;
}

type CartListener = () => void;

const STORAGE_KEY = "take-ownership-cart";

interface CartStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

class CartStore {
  private items: CartItem[] = [];
  private listeners: CartListener[] = [];
  private storage: CartStorage | null;

  constructor(storage?: CartStorage) {
    this.storage = storage ?? safeStorage();
    this.items = this.load();
  }

  private load(): CartItem[] {
    try {
      const raw = this.storage?.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (i): i is CartItem =>
          i && typeof i.product_id === "string" && typeof i.quantity === "number"
      );
    } catch {
      return [];
    }
  }

  private save(): void {
    try {
      this.storage?.setItem(STORAGE_KEY, JSON.stringify(this.items));
    } catch {
      // localStorage đầy hoặc bị chặn: giỏ vẫn còn trong bộ nhớ
    }
  }

  getItems(): CartItem[] {
    return this.items;
  }

  getTotalCount(): number {
    return this.items.reduce((sum, i) => sum + i.quantity, 0);
  }

  getSubtotal(): number {
    return this.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  }

  addItem(item: Omit<CartItem, "quantity">, qty = 1): void {
    const existing = this.items.find((i) => i.product_id === item.product_id);
    if (existing) {
      const newQty = existing.quantity + qty;
      existing.quantity = Math.min(newQty, existing.stock);
    } else {
      this.items.push({ ...item, quantity: Math.min(qty, item.stock) });
    }
    this.notify();
  }

  updateQty(product_id: string, qty: number): void {
    const item = this.items.find((i) => i.product_id === product_id);
    if (!item) return;
    if (qty <= 0) {
      this.removeItem(product_id);
      return;
    }
    item.quantity = Math.min(qty, item.stock);
    this.notify();
  }

  removeItem(product_id: string): void {
    this.items = this.items.filter((i) => i.product_id !== product_id);
    this.notify();
  }

  clear(): void {
    this.items = [];
    this.notify();
  }

  subscribe(fn: CartListener): () => void {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  private notify(): void {
    this.save();
    this.listeners.forEach((fn) => fn());
  }
}

function safeStorage(): CartStorage | null {
  try {
    const s = globalThis.localStorage;
    const probe = "__cart_probe__";
    s.setItem(probe, "1");
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

export { CartStore };
export const cart = new CartStore();
