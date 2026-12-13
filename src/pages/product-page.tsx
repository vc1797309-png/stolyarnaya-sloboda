import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, ChevronRight, Star, ArrowUpRight } from 'lucide-react';
import { productBySlug, products, makers, money, categoryNames } from '@/data/market-data';
import { useFavorite } from '@/hooks/use-favorite';
import { ProductCard } from '@/components/product-card';
export default function ProductPage() {
  const {slug=''} = useParams(); const product=productBySlug(slug); const [active,setActive]=useState(0);
  const {favorite,toggleFavorite}=useFavorite(slug);
  const maker=product?makers.find(m=>m.slug===product.makerSlug):undefined;
  const related=product?products.filter(p=>p.category===product.category&&p.slug!==product.slug).slice(0,4):[];
  if(!product||!maker) return <main className="mx-auto max-w-5xl px-5 py-24 text-center"><h1 className="serif text-4xl">Вещь не найдена</h1><Link className="inline-block mt-5 underline" to="/catalog">Вернуться в каталог</Link></main>;
  return <main className="mx-auto max-w-[1400px] px-5 lg:px-10 py-8 sm:py-12">
    <nav className="text-xs text-muted-foreground flex gap-2 mb-7"><Link to="/">Главная</Link><ChevronRight size={14}/><Link to={`/category/${product.category}`}>{categoryNames[product.category]}</Link><ChevronRight size={14}/><span>{product.name}</span></nav>
    <div className="grid lg:grid-cols-[1.05fr_.95fr] gap-8 lg:gap-14">
      <div><div className="aspect-[.95] bg-secondary overflow-hidden"><img src={product.images[active]} alt={`${product.name} — вид ${active+1}`} className="w-full h-full object-cover" data-testid="img-product-main"/></div>{product.images.length>1&&<div className="flex gap-3 mt-3">{product.images.map((img,i)=><button key={img} onClick={()=>setActive(i)} className={`w-20 aspect-square overflow-hidden border-2 ${active===i?'border-primary':'border-transparent'}`} aria-label={`Показать фотографию ${i+1}`} data-testid={`button-gallery-${i}`}><img src={img} alt="" className="w-full h-full object-cover"/></button>)}</div>}</div>
      <section className="lg:pt-4"><p className="text-[10px] uppercase tracking-[.2em] text-primary">{categoryNames[product.category]} · {product.availability}</p><h1 className="serif text-4xl sm:text-5xl leading-tight mt-3">{product.name}</h1><Link to={`/masters/${maker.slug}`} className="inline-flex gap-2 items-center text-sm text-muted-foreground mt-4 hover:text-primary" data-testid="link-product-maker">{maker.name}<ArrowUpRight size={14}/></Link>
        <div className="flex items-center gap-2 mt-5 text-sm"><Star size={15} className="fill-accent text-accent"/><span>{product.rating}</span><span className="text-muted-foreground">· {product.reviews} отзывов (демо)</span></div>
        <div className="flex items-end gap-3 mt-6"><p className="serif text-3xl" data-testid="text-product-price">{money(product.price)}</p>{product.oldPrice&&<del className="text-muted-foreground text-sm">{money(product.oldPrice)}</del>}</div>
        <p className="mt-5 leading-7 text-sm text-muted-foreground">{product.fullDescription}</p>
        <button onClick={toggleFavorite} className={`mt-7 inline-flex items-center gap-2 px-5 py-3 rounded-full border border-primary text-sm ${favorite?'bg-primary text-primary-foreground':'text-primary hover:bg-primary/10'}`} data-testid="button-product-favorite"><Heart size={16} fill={favorite?'currentColor':'none'}/>{favorite?'В избранном':'Сохранить в избранное'}</button>
        <p className="mt-4 text-xs leading-5 text-muted-foreground">Это демонстрационная карточка: наличие и цена не являются подтверждённым предложением. Корзина и оформление заказа на этом этапе не доступны.</p>
      </section>
    </div>
    <div className="grid md:grid-cols-2 gap-8 lg:gap-16 mt-16 border-t border-border pt-10">
      <section><p className="text-[10px] uppercase tracking-[.2em] text-primary mb-3">Характер вещи</p><h2 className="serif text-3xl mb-5">Спокойная сила массива</h2><p className="text-sm text-muted-foreground leading-7">{product.woodGuide}</p><div className="mt-7 border-t border-border">{product.specs.map(([k,v])=><div key={k} className="grid grid-cols-[1fr_1fr] gap-3 border-b border-border py-3 text-sm"><span className="text-muted-foreground">{k}</span><span>{v}</span></div>)}</div></section>
      <div className="space-y-8"><section className="bg-secondary/60 p-6 sm:p-8"><p className="text-[10px] uppercase tracking-[.2em] text-primary">Мастерская</p><div className="flex gap-5 items-center mt-4"><img src={maker.image} alt={maker.name} className="w-20 h-20 object-cover rounded-full"/><div><h2 className="serif text-2xl">{maker.name}</h2><p className="text-xs text-muted-foreground mt-1">{maker.years}</p></div></div><p className="text-sm leading-6 text-muted-foreground mt-4">{maker.bio}</p><Link to={`/masters/${maker.slug}`} className="inline-flex items-center gap-2 mt-4 text-sm underline" data-testid="link-maker-stamp">Профиль мастерской <ArrowUpRight size={14}/></Link></section><section><h2 className="serif text-2xl">Уход за деревом</h2><p className="text-sm leading-7 text-muted-foreground mt-3">Протирайте мягкой слегка влажной тканью и сразу вытирайте насухо. Не замачивайте и не оставляйте рядом с источником тепла. Для обновления поверхности используйте подходящее пищевое масло или воск после полного высыхания.</p></section></div>
    </div>
    {related.length>0&&<section className="mt-16"><div className="flex justify-between items-end mb-6"><div><p className="text-[10px] uppercase tracking-[.2em] text-primary">Ещё в этой подборке</p><h2 className="serif text-3xl mt-2">Рядом по духу</h2></div><Link to={`/category/${product.category}`} className="text-sm underline">Все изделия</Link></div><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">{related.map((p,i)=><ProductCard key={p.id} product={{slug:p.slug,name:p.name,maker:p.maker,price:money(p.price),image:p.images[0],tag:p.availability,wood:p.wood,rating:p.rating,reviews:p.reviews,badges:p.badges}} index={i}/>)}</div></section>}
  </main>;
}
