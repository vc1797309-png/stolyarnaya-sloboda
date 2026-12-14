import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, ChevronRight, Star, ArrowUpRight } from 'lucide-react';
import { products, makers, money, categoryNames, woodChoices, woodGuides } from '@/data/market-data';
import { useFavorite } from '@/hooks/use-favorite';
import { ProductCard } from '@/components/product-card';
import { getProducts, readLocal, writeLocal, STORAGE } from '@/data/local-store';
import { PageMeta } from '@/components/page-meta';
import { toast } from '@/hooks/use-toast';
import { russianCount } from '@/lib/russian-count';
export default function ProductPage() {
  const {slug=''} = useParams(); const product=getProducts(products).find(p=>p.slug===slug); const [active,setActive]=useState(0);
  const {favorite,toggleFavorite}=useFavorite(slug);
  const maker=product?makers.find(m=>m.slug===product.makerSlug):undefined;
  const related=product?getProducts(products).filter(p=>p.category===product.category&&p.slug!==product.slug).slice(0,4):[];
  if(!product||!maker) return <main className="mx-auto max-w-5xl px-5 py-24 text-center"><PageMeta title="Изделие не найдено — Столярная слобода" description="Такого изделия больше нет в локальном каталоге. Посмотрите другие работы мастеров Омска."/><h1 className="serif text-4xl">Вещь не найдена</h1><Link className="inline-block mt-5 underline" to="/catalog" data-testid="link-product-not-found-catalog">Вернуться в каталог</Link></main>;
  const specifications = new Map(product.specs);
  specifications.set('Порода дерева', woodChoices.find((wood) => wood.value === product.wood)?.name ?? product.wood);
  specifications.set('Размеры', product.dimensions);
  specifications.set('Вес', product.weight);
  specifications.set('Покрытие', product.finish);
  const makerStamp = maker.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toLocaleUpperCase('ru-RU');
  const addToCart=()=>{const current=readLocal<{slug:string;quantity:number}[]>(STORAGE.cart,[]);const exists=current.find(x=>x.slug===product.slug);const quantity=product.availability==='Единственный экземпляр'?1:(exists?.quantity||0)+1;const next=exists?current.map(x=>x.slug===product.slug?{...x,quantity}:x):[...current,{slug:product.slug,quantity}];if(writeLocal(STORAGE.cart,next))toast({title:'Добавлено в корзину',description:product.name});else toast({title:'Не удалось сохранить корзину',variant:'destructive'});};
  const addCompare=()=>{const current=readLocal<string[]>(STORAGE.compare,[]);if(current.includes(product.slug)){toast({title:'Уже добавлено к сравнению'});return;}if(writeLocal(STORAGE.compare,[...current,product.slug]))toast({title:'Добавлено к сравнению'});else toast({title:'Не удалось сохранить список',variant:'destructive'});};
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images,
    description: product.description,
    sku: product.id,
    brand: { '@type': 'Brand', name: product.maker },
    ...(product.reviews > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: product.rating, reviewCount: product.reviews } } : {}),
    offers: {
      '@type': 'Offer',
      priceCurrency: 'RUB',
      price: product.price,
      availability: product.availability === 'Под заказ' ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock',
    },
  };
  return <main className="mx-auto max-w-[1400px] px-5 lg:px-10 py-8 sm:py-12"><PageMeta title={`${product.name} — Столярная слобода`} description={product.description} type="product" image={product.images[0]}/><script type="application/ld+json">{JSON.stringify(productSchema)}</script>
    <nav className="text-xs text-muted-foreground flex gap-2 mb-7"><Link to="/">Главная</Link><ChevronRight size={14}/><Link to={`/category/${product.category}`}>{categoryNames[product.category]}</Link><ChevronRight size={14}/><span>{product.name}</span></nav>
    <div className="grid lg:grid-cols-[1.05fr_.95fr] gap-8 lg:gap-14">
      <div><div className="aspect-[.95] bg-secondary overflow-hidden"><img src={product.images[active]} alt={`${product.name} — вид ${active+1}`} className="w-full h-full object-cover" data-testid="img-product-main"/></div>{product.images.length>1&&<div className="flex gap-3 mt-3">{product.images.map((img,i)=><button key={img} onClick={()=>setActive(i)} className={`w-20 aspect-square overflow-hidden border-2 ${active===i?'border-primary':'border-transparent'}`} aria-label={`Показать фотографию ${i+1}`} data-testid={`button-gallery-${i}`}><img src={img} alt="" className="w-full h-full object-cover"/></button>)}</div>}</div>
      <section className="lg:pt-4"><p className="text-[10px] uppercase tracking-[.2em] text-primary">{categoryNames[product.category]} · {product.availability}</p><h1 className="serif text-4xl sm:text-5xl leading-tight mt-3">{product.name}</h1><Link to={`/masters/${maker.slug}`} className="inline-flex gap-2 items-center text-sm text-muted-foreground mt-4 hover:text-primary" data-testid="link-product-maker">{maker.name}<ArrowUpRight size={14}/></Link>
        <div className="flex items-center gap-2 mt-5 text-sm"><Star size={15} className="fill-accent text-accent"/><span>{product.rating}</span><span className="text-muted-foreground">· {russianCount(product.reviews, ['отзыв', 'отзыва', 'отзывов'])} (демо)</span></div>
        <div className="flex items-end gap-3 mt-6"><p className="serif text-3xl" data-testid="text-product-price">{money(product.price)}</p>{product.oldPrice&&<del className="text-muted-foreground text-sm">{money(product.oldPrice)}</del>}</div>
        <p className="mt-5 leading-7 text-sm text-muted-foreground">{product.fullDescription}</p>
         <div className="flex flex-wrap gap-3 mt-7"><button onClick={toggleFavorite} className={`inline-flex items-center gap-2 px-5 py-3 rounded-full border border-primary text-sm ${favorite?'bg-primary text-primary-foreground':'text-primary hover:bg-primary/10'}`} data-testid="button-product-favorite"><Heart size={16} fill={favorite?'currentColor':'none'}/>{favorite?'В избранном':'Сохранить в избранное'}</button><button onClick={addToCart} className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-primary text-primary-foreground text-sm" data-testid="button-add-to-cart">В корзину</button><button onClick={addCompare} className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-border text-sm" data-testid="button-add-to-compare">Сравнить</button></div>
         <p className="mt-4 text-xs leading-5 text-muted-foreground">Демонстрационный заказ сохраняется локально в браузере. Оплата на сайте не производится.</p>
      </section>
    </div>
    <div className="grid md:grid-cols-2 gap-8 lg:gap-16 mt-16 border-t border-border pt-10">
      <div className="space-y-9">
        <section>
          <p className="text-[10px] uppercase tracking-[.2em] text-primary mb-3">Паспорт изделия</p>
          <h2 className="serif text-3xl mb-5">Характеристики</h2>
          <div className="overflow-x-auto border-y border-border" data-testid="product-specifications">
            <table className="w-full text-sm">
              <tbody>{[...specifications].map(([label, value]) => <tr key={label} className="border-b border-border last:border-b-0"><th scope="row" className="w-1/2 py-3 pr-4 text-left font-normal text-muted-foreground">{label}</th><td className="py-3">{value}</td></tr>)}</tbody>
            </table>
          </div>
        </section>
        <section>
          <p className="text-[10px] uppercase tracking-[.2em] text-primary mb-3">Материал</p>
          <h2 className="serif text-2xl">О породе дерева</h2>
          <p className="text-sm text-muted-foreground leading-7 mt-3">{product.woodGuide || woodGuides[product.wood] || `Изделие сделано из массива: ${product.wood}.`}</p>
        </section>
      </div>
      <div className="space-y-8">
        <section className="bg-secondary/60 p-6 sm:p-8" data-testid="product-maker-history">
          <p className="text-[10px] uppercase tracking-[.2em] text-primary">Мастерская автора</p>
          <h2 className="serif text-2xl mt-2">История мастера</h2>
          <div className="flex gap-5 items-center mt-4">
            <img src={maker.image} alt={maker.name} className="w-20 h-20 object-cover rounded-full"/>
            <div className="min-w-0"><h3 className="serif text-xl">{maker.name}</h3><p className="text-xs text-muted-foreground mt-1">{maker.years}</p></div>
            <span className="ml-auto shrink-0 text-center" data-testid="maker-stamp"><span aria-hidden="true" className="w-12 h-12 rounded-full border border-primary/70 flex items-center justify-center text-xs text-primary">{makerStamp}</span><span className="block text-[9px] text-muted-foreground mt-1">Клеймо</span></span>
          </div>
          <p className="text-sm leading-6 text-muted-foreground mt-4">{maker.bio}</p>
          <Link to={`/masters/${maker.slug}`} className="inline-flex items-center gap-2 mt-4 text-sm underline" data-testid="link-maker-stamp">История мастерской <ArrowUpRight size={14}/></Link>
        </section>
        <section>
          <h2 className="serif text-2xl">Уход за изделием</h2>
          <p className="text-sm leading-7 text-muted-foreground mt-3">Протирайте мягкой слегка влажной тканью и сразу вытирайте насухо. Не замачивайте и не оставляйте рядом с источником тепла. Для обновления поверхности используйте подходящее пищевое масло или воск после полного высыхания.</p>
        </section>
      </div>
    </div>
    {related.length>0&&<section className="mt-16"><div className="flex justify-between items-end mb-6"><div><p className="text-[10px] uppercase tracking-[.2em] text-primary">Ещё в этой подборке</p><h2 className="serif text-3xl mt-2">Рядом по духу</h2></div><Link to={`/category/${product.category}`} className="text-sm underline">Все изделия</Link></div><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">{related.map((p,i)=><ProductCard key={p.id} product={{slug:p.slug,name:p.name,maker:p.maker,price:money(p.price),image:p.images[0],tag:p.availability,wood:p.wood,rating:p.rating,reviews:p.reviews,badges:p.badges}} index={i}/>)}</div></section>}
  </main>;
}
