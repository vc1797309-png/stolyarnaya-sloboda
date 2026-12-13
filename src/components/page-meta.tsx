import { useEffect } from 'react';

export function PageMeta({ title, description, type = 'website', image }: { title: string; description: string; type?: string; image?: string }) {
  useEffect(() => {
    document.title = title;
    const set = (selector: string, attr: string, value: string) => {
      let el = document.head.querySelector(selector) as HTMLMetaElement | null;
      if (!el) { el = document.createElement('meta'); document.head.appendChild(el); }
      el.setAttribute(attr, value);
    };
    set('meta[name="description"]', 'name', 'description'); set('meta[name="description"]', 'content', description);
    set('meta[property="og:title"]', 'property', 'og:title'); set('meta[property="og:title"]', 'content', title);
    set('meta[property="og:description"]', 'property', 'og:description'); set('meta[property="og:description"]', 'content', description);
    set('meta[property="og:type"]', 'property', 'og:type'); set('meta[property="og:type"]', 'content', type);
    if (image) {
      set('meta[property="og:image"]', 'property', 'og:image');
      set('meta[property="og:image"]', 'content', image);
    } else {
      document.head.querySelector('meta[property="og:image"]')?.remove();
    }
    const base = import.meta.env.VITE_SITE_URL as string | undefined;
    if (base) {
      let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
      canonical.href = `${base.replace(/\/$/, '')}${window.location.pathname}`;
      set('meta[property="og:url"]', 'property', 'og:url'); set('meta[property="og:url"]', 'content', canonical.href);
    } else {
      document.head.querySelector('link[rel="canonical"]')?.remove();
      document.head.querySelector('meta[property="og:url"]')?.remove();
    }
  }, [title, description, type, image]);
  return null;
}
