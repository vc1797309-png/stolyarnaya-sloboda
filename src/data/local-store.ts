import type { Product } from './market-data';

export const STORAGE = {
  cart: 'sloboda-cart',
  favorites: 'sloboda-favorites',
  compare: 'sloboda-compare',
  orders: 'sloboda-orders',
  requests: 'sloboda-custom-requests',
  user: 'sloboda-account',
  products: 'sloboda-products',
  reviews: 'sloboda-reviews',
  admin: 'sloboda-admin-session',
} as const;

export type CartLine = { slug: string; quantity: number };
export type OrderLine = { name: string; slug: string; maker: string; price: number; quantity: number; subtotal: number };
export type Order = {
  number: string; items: OrderLine[]; subtotal: number; discount: number; shipping: number; total: number;
  customerName: string; phone: string; deliveryMode: string; district: string; status: string; timestamp: string;
};
export type CustomRequest = { ref: string; createdAt: string; form: Record<string, string>; estimate: number; status?: 'new' | 'in progress' | 'ready' };
export type Review = { id: string; productSlug: string; maker: string; name: string; rating: number; text: string; createdAt: string };

export function readLocal<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
}
export function writeLocal<T>(key: string, value: T): boolean {
  try { localStorage.setItem(key, JSON.stringify(value)); window.dispatchEvent(new Event('sloboda-storage')); return true; } catch { return false; }
}
export function getProducts(base: Product[]): Product[] {
  const edits = readLocal<Record<string, Partial<Product>>>(STORAGE.products, {});
  const added = readLocal<Product[]>('sloboda-added-products', []);
  const mergeEdit = (product: Product): Product => {
    const merged = { ...product, ...(edits[product.slug] || {}) };
    const specs = merged.specs.map(([label, value]): [string, string] => (
      label === 'Статус' ? [label, merged.availability] : [label, value]
    ));
    if (!specs.some(([label]) => label === 'Статус')) specs.push(['Статус', merged.availability]);
    const availabilityBadges = ['В наличии', 'Под заказ', 'Единственный экземпляр'];
    const badges = [...new Set([...merged.badges.filter(badge => !availabilityBadges.includes(badge)), merged.availability])];
    return { ...merged, specs, badges };
  };
  return [...base.map(mergeEdit), ...added.map(mergeEdit)];
}
export function saveProductEdit(slug: string, values: Partial<Product>) {
  const edits = readLocal<Record<string, Partial<Product>>>(STORAGE.products, {});
  if (!writeLocal(STORAGE.products, { ...edits, [slug]: { ...edits[slug], ...values } })) return false;
  if (values.availability === 'Единственный экземпляр') {
    const cart = readLocal<CartLine[]>(STORAGE.cart, []);
    const normalized = cart.map(line => line.slug === slug ? { ...line, quantity: 1 } : line);
    if (normalized.some((line, index) => line.quantity !== cart[index]?.quantity) && !writeLocal(STORAGE.cart, normalized)) return false;
  }
  return true;
}
