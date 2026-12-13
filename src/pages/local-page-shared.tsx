import { useEffect, useState } from 'react';
import { PageMeta } from '@/components/page-meta';
import { getProducts, readLocal, STORAGE } from '@/data/local-store';
import { products as baseProducts } from '@/data/market-data';

export const pageFrame = 'mx-auto max-w-[1400px] px-5 lg:px-10 py-10 sm:py-14';
export const inputStyle = 'w-full border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary';
export const buttonStyle = 'inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40';
export const productsNow = () => getProducts(baseProducts);
export function LocalPageHeading({ title, description }: { title: string; description: string }) {
  return <><PageMeta title={title} description={description}/><p className="text-[10px] uppercase tracking-[.2em] text-primary">Столярная слобода · Омск</p></>;
}
export function useLocalRefresh() {
  const [, refresh] = useState(0);
  useEffect(() => {
    const update = () => refresh(value => value + 1);
    window.addEventListener('sloboda-storage', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('sloboda-storage', update);
      window.removeEventListener('storage', update);
    };
  }, []);
}
export function localCartCount() {
  return readLocal<{ slug: string; quantity: number }[]>(STORAGE.cart, []).reduce((total, item) => total + item.quantity, 0);
}
