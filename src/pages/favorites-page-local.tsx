import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { ProductCard } from '@/components/product-card';
import { money } from '@/data/market-data';
import { readLocal, STORAGE } from '@/data/local-store';
import { buttonStyle, LocalPageHeading, pageFrame, productsNow, useLocalRefresh } from './local-page-shared';

export default function FavoritesPageLocal() {
  useLocalRefresh();
  const slugs = readLocal<string[]>(STORAGE.favorites, []);
  const saved = productsNow().filter(product => slugs.includes(product.slug));
  return (
    <main className={pageFrame}>
      <LocalPageHeading title="Избранное — Столярная слобода" description="Сохранённые изделия омских мастеров." />
      <h1 className="serif text-4xl sm:text-6xl mt-3">Избранное</h1>
      {saved.length ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-9">
          {saved.map((product, index) => <ProductCard key={product.slug} product={{ slug: product.slug, name: product.name, maker: product.maker, price: money(product.price), image: product.images[0], tag: product.availability, wood: product.wood, rating: product.rating, reviews: product.reviews, badges: product.badges }} index={index} />)}
        </div>
      ) : (
        <div className="mt-9 border border-dashed border-border p-12 text-center">
          <Heart className="mx-auto text-primary" />
          <h2 className="serif text-2xl mt-4">Пока ничего не отложили</h2>
          <Link to="/catalog" className={`${buttonStyle} mt-5`} data-testid="link-favorites-catalog">Перейти в каталог</Link>
        </div>
      )}
    </main>
  );
}
