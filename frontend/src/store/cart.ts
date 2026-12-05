export interface CartItem {
  product_id: string;
  name: string;
  price: number;
  stock: number;
  image: string | null;
  quantity: number;
}

type CartListener = () => void;

class CartStore {
  private items: CartItem[] = [];
  private listeners: CartListener[] = [];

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
    this.listeners.forEach((fn) => fn());
  }
}

export const cart = new CartStore();
