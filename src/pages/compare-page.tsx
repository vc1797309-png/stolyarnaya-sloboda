import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Product, money } from '@/data/market-data';
import { readLocal, writeLocal, STORAGE } from '@/data/local-store';
import { toast } from '@/hooks/use-toast';
import { LocalPageHeading, pageFrame, productsNow, useLocalRefresh } from './local-page-shared';

export default function ComparePage() {
  useLocalRefresh();
  const [selected, setSelected] = useState<string[]>(() => readLocal(STORAGE.compare, []));
  const chosen = productsNow().filter(product => selected.includes(product.slug));
  function toggle(slug: string) {
    const next = selected.includes(slug) ? selected.filter(item => item !== slug) : [...selected, slug];
    if (writeLocal(STORAGE.compare, next)) {
      setSelected(next);
      toast({ title: selected.includes(slug) ? 'Изделие убрано из сравнения' : 'Добавлено к сравнению' });
    } else toast({ title: 'Не удалось сохранить сравнение', variant: 'destructive' });
  }
  const rows: [string, (product: Product) => string][] = [
    ['Цена', product => money(product.price)], ['Мастер', product => product.maker],
    ['Порода', product => product.wood], ['Размер', product => product.dimensions],
    ['Вес', product => product.weight], ['Отделка', product => product.finish],
    ['Наличие', product => product.availability], ['Рейтинг', product => String(product.rating)],
  ];
  return (
    <main className={pageFrame}>
      <LocalPageHeading title="Сравнение изделий — Столярная слобода" description="Сравните породу, размеры, отделку и характеристики изделий." />
      <h1 className="serif text-4xl sm:text-6xl mt-3">Сравнение</h1>
      <label className="block max-w-lg mt-7 text-sm">Добавить изделие
        <select className="w-full border border-border bg-background px-3 py-3 text-sm mt-2" value="" onChange={event => event.target.value && toggle(event.target.value)} data-testid="select-compare-product">
          <option value="">Выберите изделие</option>
          {productsNow().filter(product => !selected.includes(product.slug)).map(product => <option key={product.slug} value={product.slug}>{product.name}</option>)}
        </select>
      </label>
      {!chosen.length ? (
        <p className="mt-8 border border-dashed border-border p-10 text-center text-muted-foreground">Выберите товары для сравнения — список останется в этом браузере.</p>
      ) : (
        <div className="overflow-x-auto mt-8">
          <table className="w-full min-w-[700px] border-collapse text-sm">
            <thead><tr><th className="w-40" />{chosen.map(product => (
              <th key={product.slug} className="p-4 text-left align-top">
                <img src={product.images[0]} alt={product.name} className="w-32 aspect-square object-cover mb-3" />
                <Link to={`/product/${product.slug}`} className="serif text-lg" data-testid={`link-compare-product-${product.slug}`}>{product.name}</Link>
                <button className="block mt-2 text-xs underline text-muted-foreground" onClick={() => toggle(product.slug)} data-testid={`button-compare-remove-${product.slug}`}>Убрать</button>
              </th>
            ))}</tr></thead>
            <tbody>{rows.map(([label, valueFor]) => {
              const values = chosen.map(valueFor);
              const differs = new Set(values).size > 1;
              return <tr key={label}><th className="border-t border-border p-3 text-left font-medium">{label}</th>{chosen.map((product, index) => <td key={product.slug} className={`border-t border-border p-3 ${differs ? 'bg-accent/20' : ''}`} data-testid={`compare-value-${product.slug}-${label}`}>{values[index]}</td>)}</tr>;
            })}</tbody>
          </table>
        </div>
      )}
    </main>
  );
}
