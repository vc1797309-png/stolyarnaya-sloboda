import { Link } from 'react-router-dom';
import { Heart, ArrowUpRight, Star } from 'lucide-react';
import { useFavorite } from '@/hooks/use-favorite';
import { woodTextures } from '@/data/market-data';

export function ProductCard({ product, index = 0 }: { product: { slug: string; name: string; maker: string; price: string; image: string; tag: string; wood?: string; rating?: number; reviews?: number; badges?: string[] }; index?: number }) {
  const { favorite, toggleFavorite } = useFavorite(product.slug);
  const chips = [...new Set([product.tag, ...(product.badges || [])])].filter(Boolean);
  return <article className="group min-w-0 reveal" style={{ animationDelay: `${Math.min(index, 5) * 70}ms` }}>
    <div className="relative overflow-hidden bg-secondary/70 rounded-[3px] aspect-[.88]">
      <Link to={`/product/${product.slug}`} className="absolute inset-0" aria-label={product.name} data-testid={`link-product-${product.slug}`}><img src={product.image} alt={product.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" /></Link>
      <span className="absolute top-3 left-3 flex flex-wrap gap-1 max-w-[78%]">{chips.slice(0,3).map(chip=><span key={chip} className="bg-background/90 backdrop-blur text-[9px] tracking-wide uppercase px-2 py-1.5">{chip}</span>)}</span>
      <button className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-background/90 flex items-center justify-center transition-all hover:bg-background ${favorite ? 'text-primary' : 'text-foreground/70'}`} onClick={toggleFavorite} aria-label={favorite ? 'Убрать из избранного' : 'В избранное'} data-testid={`button-favorite-${product.slug}`}><Heart size={17} fill={favorite ? 'currentColor' : 'none'} strokeWidth={1.6} /></button>
      <Link to={`/product/${product.slug}`} className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-background/95 flex items-center justify-center opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all" aria-label={`Открыть: ${product.name}`} data-testid={`link-product-open-${product.slug}`}><ArrowUpRight size={17} /></Link>
    </div>
    <div className="pt-3.5">
      <div className="flex items-start justify-between gap-2"><Link to={`/product/${product.slug}`} className="serif text-[17px] sm:text-[19px] leading-tight hover:text-primary transition-colors" data-testid={`link-product-title-${product.slug}`}>{product.name}</Link><p className="text-sm font-semibold whitespace-nowrap pt-0.5" data-testid={`text-price-${product.slug}`}>{product.price}</p></div>
      <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
        {product.wood&&<span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground" data-testid={`text-wood-${product.slug}`}><img src={woodTextures[product.wood]} alt="" className="w-4 h-4 rounded-full border border-border object-cover"/>{product.wood}</span>}
        <span className="text-xs text-muted-foreground">{product.maker}</span>
      </div>
      {product.rating!==undefined&&<div className="flex items-center gap-1 mt-2 text-[11px]" data-testid={`text-rating-${product.slug}`}><Star size={12} className="fill-accent text-accent"/><span>{product.rating}</span><span className="text-muted-foreground">· {product.reviews||0} отзывов</span></div>}
    </div>
  </article>;
}
