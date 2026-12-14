import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, ChevronRight } from 'lucide-react';
import { categories } from '@/data/home-data';
import { categoryBySlug, makers, money, products, woodChoices } from '@/data/market-data';
import { ProductCard } from '@/components/product-card';
import { Slider } from '@/components/ui/slider';
import { getProducts } from '@/data/local-store';
import { PageMeta } from '@/components/page-meta';
import { russianCount } from '@/lib/russian-count';

const purposes=['подарок','на кухню','для бани','свадебный'];
const availabilityChoices=['В наличии','Под заказ','Единственный экземпляр'];
const titleCase=(v:string)=>v.charAt(0).toUpperCase()+v.slice(1);
export default function CatalogPage() {
  const [revision,setRevision]=useState(0);
  useEffect(()=>{const update=()=>setRevision(v=>v+1);window.addEventListener('sloboda-storage',update);window.addEventListener('storage',update);return()=>{window.removeEventListener('sloboda-storage',update);window.removeEventListener('storage',update)}},[]);
  const currentProducts=getProducts(products);
  const priceLimit=Math.max(45000,...currentProducts.map(product=>product.price));
  const {slug}=useParams(); const [params,setParams]=useSearchParams();
  const [more,setMore]=useState(false),[mobileFilters,setMobileFilters]=useState(false);
  const category=slug?categoryBySlug(slug):undefined;
  const q=params.get('q')||'', woods=params.getAll('wood').flatMap(v=>v.split(',')).filter(Boolean);
  const maker=params.get('maker')||'',status=params.get('status')||'',purpose=params.get('purpose')||'',finish=params.get('finish')||'';
  const requestedMin=params.has('min')?Number(params.get('min')):0,requestedMax=params.has('max')?Number(params.get('max')):priceLimit;
  const boundedMin=Number.isFinite(requestedMin)?Math.min(priceLimit,Math.max(0,requestedMin)):0;
  const boundedMax=Number.isFinite(requestedMax)?Math.min(priceLimit,Math.max(0,requestedMax)):priceLimit;
  const min=Math.min(boundedMin,boundedMax),max=Math.max(boundedMin,boundedMax);
  const sort=params.get('sort')||'popular';
  const set=(key:string,value:string)=>{const next=new URLSearchParams(params);value?next.set(key,value):next.delete(key);setParams(next,{replace:key==='q'});};
  const setWoods=(value:string,checked:boolean)=>{const next=new Set(woods);checked?next.add(value):next.delete(value);const query=new URLSearchParams(params);query.delete('wood');if(next.size)query.set('wood',[...next].join(','));setParams(query);};
  const setPriceRange=(values:number[])=>{const [lower,upper]=values;const query=new URLSearchParams(params);lower>0?query.set('min',String(lower)):query.delete('min');upper<priceLimit?query.set('max',String(upper)):query.delete('max');setParams(query,{replace:true});};
  const clearFilters=()=>setParams(new URLSearchParams());
  const filtered=useMemo(()=>{
     const list=currentProducts.filter(p=>(!category||p.category===slug)&&(!q||`${p.name} ${p.wood} ${p.maker}`.toLowerCase().includes(q.toLowerCase()))&&(!woods.length||woods.includes(p.wood))&&(!maker||p.makerSlug===maker)&&(!status||p.availability===status)&&(!purpose||p.purposes.includes(purpose))&&(!finish||p.finish===finish)&&p.price>=min&&p.price<=max);
    return list.sort((a,b)=>sort==='price-asc'?a.price-b.price:sort==='price-desc'?b.price-a.price:sort==='rating'?b.rating-a.rating:sort==='newest'?b.createdAt.localeCompare(a.createdAt):sort==='popular'?b.popularity-a.popularity:0);
   },[category,slug,q,woods.join('|'),maker,status,purpose,finish,min,max,sort,revision]);
  const visible=more?filtered:filtered.slice(0,12);
  const sidebar=<div className="space-y-7">
     <FilterGroup title="Категория">{categories.map(c=><Link key={c.slug} to={`/category/${c.slug}${params.toString()?`?${params.toString()}`:''}`} className={`block py-1.5 text-sm ${slug===c.slug?'text-primary font-semibold':'text-muted-foreground hover:text-foreground'}`} data-testid={`filter-category-${c.slug}`}>{c.title}<span className="ml-2 text-xs opacity-60">{currentProducts.filter(p=>p.category===c.slug).length}</span></Link>)}</FilterGroup>
    <FilterGroup title="Порода дерева"><div className="grid grid-cols-2 gap-2">{woodChoices.map(w=><label key={w.value} className={`flex items-center gap-2 p-2 border cursor-pointer text-xs ${woods.includes(w.value)?'border-primary bg-primary/10':'border-border'}`}><input type="checkbox" checked={woods.includes(w.value)} onChange={e=>setWoods(w.value,e.target.checked)} data-testid={`filter-wood-${w.value}`}/><img src={w.image} alt="" className="w-7 h-7 rounded-sm object-cover"/><span>{w.name}</span></label>)}</div></FilterGroup>
      <FilterGroup title="Цена, ₽"><div className="flex justify-between text-xs text-muted-foreground mb-4"><span>От {money(min)}</span><span>До {money(max)}</span></div><Slider min={0} max={priceLimit} step={100} value={[min,max]} onValueChange={setPriceRange} aria-label="Диапазон цены" className="py-1" data-testid="range-price-minmax"/></FilterGroup>
    <FilterGroup title="Мастер"><select value={maker} onChange={e=>set('maker',e.target.value)} className="w-full bg-background border border-border rounded px-3 py-2 text-sm" data-testid="filter-maker"><option value="">Все мастера</option>{makers.map(m=><option key={m.slug} value={m.slug}>{m.name}</option>)}</select></FilterGroup>
    <FilterGroup title="Наличие">{availabilityChoices.map(v=><label key={v} className="flex items-center gap-2 py-1 text-sm cursor-pointer"><input type="radio" name="status" checked={status===v} onChange={()=>set('status',status===v?'':v)} data-testid={`filter-status-${v}`}/>{v}</label>)}</FilterGroup>
    <FilterGroup title="Назначение">{purposes.map(v=><label key={v} className="flex items-center gap-2 py-1 text-sm cursor-pointer"><input type="radio" name="purpose" checked={purpose===v} onChange={()=>set('purpose',purpose===v?'':v)} data-testid={`filter-purpose-${v}`}/>{titleCase(v)}</label>)}</FilterGroup>
    <FilterGroup title="Покрытие">{['масло','воск','лак'].map(v=><label key={v} className="flex items-center gap-2 py-1 text-sm cursor-pointer"><input type="radio" name="finish" checked={finish===v} onChange={()=>set('finish',finish===v?'':v)} data-testid={`filter-finish-${v}`}/>{titleCase(v)}</label>)}</FilterGroup>
    <button onClick={clearFilters} className="text-xs underline text-muted-foreground" data-testid="button-clear-filters">Сбросить фильтры{category?' этой категории':''}</button>
  </div>;
   return <main className="mx-auto max-w-[1400px] px-5 lg:px-10 py-9 sm:py-14"><PageMeta title={`${category?.title||'Каталог изделий'} — Столярная слобода`} description="Авторские деревянные вещи мастеров Омска и области: материалы, размеры и доступные работы."/><script type="application/ld+json">{JSON.stringify({"@context":"https://schema.org","@type":"ItemList","itemListElement":filtered.slice(0,30).map((p,i)=>({"@type":"ListItem",position:i+1,name:p.name,url:import.meta.env.VITE_SITE_URL?`${import.meta.env.VITE_SITE_URL}/product/${p.slug}`:undefined}))})}</script>
     <nav aria-label="Хлебные крошки" className="text-xs text-muted-foreground flex gap-2 mb-7"><Link to="/">Главная</Link><ChevronRight size={14}/><span>{category?.title||'Каталог'}</span></nav>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-border pb-7"><div><p className="text-[10px] tracking-[.22em] uppercase text-primary mb-3">Омские мастерские · {russianCount(currentProducts.length, ['изделие', 'изделия', 'изделий'])}</p><h1 className="serif text-4xl sm:text-5xl tracking-tight">{category?.title||'Предметы с историей'}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Витрина демонстрационных работ мастеров Омска и области. Названия, цены, оценки и наличие не подтверждают реальные остатки.</p></div>
      <label className="flex items-center gap-2 border border-border rounded-full px-4 py-2.5 max-w-sm w-full bg-card"><Search size={17} className="text-muted-foreground"/><input aria-label="Поиск по товарам" placeholder="Найти по названию, дереву, мастеру" value={q} onChange={e=>set('q',e.target.value)} className="min-w-0 flex-1 bg-transparent outline-none text-sm" data-testid="input-catalog-search"/>{q&&<button onClick={()=>set('q','')} aria-label="Очистить поиск" data-testid="button-clear-search"><X size={15}/></button>}</label></div>
     <div className="flex items-center justify-between gap-3 py-5"><p className="text-sm text-muted-foreground" data-testid="text-catalog-count">Найдено: <strong className="text-foreground">{russianCount(filtered.length, ['изделие', 'изделия', 'изделий'])}</strong></p><div className="flex gap-2 items-center"><button className="md:hidden inline-flex gap-2 items-center border border-border px-3 py-2 rounded text-sm" onClick={()=>setMobileFilters(!mobileFilters)} data-testid="button-mobile-filters"><SlidersHorizontal size={15}/>Фильтры</button><label className="text-xs text-muted-foreground">Сортировка <select value={sort} onChange={e=>set('sort',e.target.value)} className="ml-1 bg-transparent text-foreground border-b border-border py-1" data-testid="select-sort"><option value="popular">По популярности</option><option value="newest">Сначала новые</option><option value="price-asc">Сначала дешевле</option><option value="price-desc">Сначала дороже</option><option value="rating">По рейтингу</option></select></label></div></div>
    <div className="grid md:grid-cols-[220px_1fr] gap-8"><aside className={`${mobileFilters?'block':'hidden'} md:block border-t md:border-t-0 border-border pt-5 md:pt-0`} aria-label="Фильтры каталога">{sidebar}</aside><section>
      {filtered.length?<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-6 gap-y-9" data-testid="catalog-grid">{visible.map((p,i)=><ProductCard key={p.id} product={{slug:p.slug,name:p.name,maker:p.maker,price:money(p.price),image:p.images[0],tag:p.availability,wood:p.wood,rating:p.rating,reviews:p.reviews,badges:p.badges}} index={i}/>)}</div>:<div className="py-24 text-center border border-dashed border-border"><p className="serif text-2xl">Таких сочетаний пока не нашли</p><p className="text-sm text-muted-foreground mt-2">Попробуйте убрать часть фильтров.</p><button onClick={clearFilters} className="mt-5 underline text-sm" data-testid="button-reset-empty">Сбросить фильтры</button></div>}
      {filtered.length>visible.length&&<button onClick={()=>setMore(true)} className="mx-auto mt-12 block border border-primary text-primary rounded-full px-7 py-3 text-sm hover:bg-primary hover:text-primary-foreground transition-colors" data-testid="button-show-more">Показать ещё изделия</button>}
    </section></div>
  </main>;
}
function FilterGroup({title,children}:{title:string;children:ReactNode}){return <section><h2 className="serif text-lg border-b border-border pb-2 mb-3">{title}</h2><div>{children}</div></section>}
