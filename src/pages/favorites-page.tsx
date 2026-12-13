import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { products, money } from '@/data/market-data';
import { ProductCard } from '@/components/product-card';
export default function FavoritesPage() {
  const [slugs,setSlugs]=useState<string[]>([]);
  useEffect(()=>{try{setSlugs(JSON.parse(localStorage.getItem('sloboda-favorites')||'[]') as string[])}catch{setSlugs([])}},[]);
  const saved=products.filter(p=>slugs.includes(p.slug));
  return <main className="mx-auto max-w-[1400px] px-5 lg:px-10 py-12 sm:py-16 min-h-[55vh]"><p className="text-[10px] uppercase tracking-[.2em] text-primary">Сохранённые находки</p><h1 className="serif text-4xl sm:text-6xl mt-3">Избранное</h1>{saved.length?<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-9">{saved.map((p,i)=><ProductCard key={p.id} product={{slug:p.slug,name:p.name,maker:p.maker,price:money(p.price),image:p.images[0],tag:p.availability,wood:p.wood,rating:p.rating,reviews:p.reviews,badges:p.badges}} index={i}/>)}</div>:<div className="mt-10 border border-dashed border-border py-16 text-center"><Heart className="mx-auto text-primary" size={26}/><h2 className="serif text-2xl mt-4">Пока ничего не отложили</h2><p className="text-sm text-muted-foreground mt-2">Нажмите сердечко у понравившейся вещи — она останется здесь.</p><Link to="/catalog" className="inline-block mt-6 rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm">Перейти в каталог</Link></div>}</main>;
}
