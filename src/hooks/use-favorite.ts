import { useState } from 'react';

const STORAGE_KEY = 'sloboda-favorites';

function readFavorites(): string[] {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value ? JSON.parse(value) as string[] : [];
  } catch {
    return [];
  }
}

export function useFavorite(productSlug: string) {
  const [favorite, setFavorite] = useState(() => readFavorites().includes(productSlug));
  const toggleFavorite = () => {
    const current = readFavorites();
    const next = favorite ? current.filter((slug) => slug !== productSlug) : [...new Set([...current, productSlug])];
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
    setFavorite(!favorite);
  };
  return { favorite, toggleFavorite };
}
