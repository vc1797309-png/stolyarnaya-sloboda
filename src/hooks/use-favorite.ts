import { useEffect, useState } from 'react';
import { readLocal, STORAGE, writeLocal } from '@/data/local-store';
import { toast } from '@/hooks/use-toast';

export function useFavorite(productSlug: string) {
  const [slugs, setSlugs] = useState<string[]>(() => readLocal(STORAGE.favorites, []));
  useEffect(() => {
    const refresh = () => setSlugs(readLocal(STORAGE.favorites, []));
    window.addEventListener('storage', refresh); window.addEventListener('sloboda-storage', refresh);
    return () => { window.removeEventListener('storage', refresh); window.removeEventListener('sloboda-storage', refresh); };
  }, []);
  const favorite = slugs.includes(productSlug);
  const toggleFavorite = () => {
    const next = favorite ? slugs.filter((slug) => slug !== productSlug) : [...new Set([...slugs, productSlug])];
    if (writeLocal(STORAGE.favorites, next)) {
      setSlugs(next);
      toast({ title: favorite ? 'Убрано из избранного' : 'Добавлено в избранное' });
    } else toast({ title: 'Не удалось сохранить избранное', variant: 'destructive' });
  };
  return { favorite, toggleFavorite };
}
