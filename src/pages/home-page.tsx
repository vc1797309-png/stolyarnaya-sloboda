import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin, MoveRight, Star } from 'lucide-react';
import { categories, heroImage, makers, products, reviews } from '@/data/home-data';
import { journalArticles } from '@/data/article-data';
import { ProductCard } from '@/components/product-card';
import { SectionHeading } from '@/components/section-heading';
import { PageMeta } from '@/components/page-meta';
import { SiteImage } from '@/components/site-image';
import { siteSettings } from '@/data/site-settings';

export default function HomePage() {
  const [reviewIndex, setReviewIndex] = useState(0);
  const review = reviews[reviewIndex];
  return <main><PageMeta title="Столярная слобода — вещи ручной работы в Омске" description="Изделия из дерева, созданные мастерами Омска и области. Познакомьтесь с мастерскими и найдите вещь для дома."/>
    <section className="relative overflow-hidden bg-[#30241e] text-[#f6ecdc] min-h-[610px] lg:min-h-[690px]">
      <SiteImage src={heroImage} alt="Солнечная мастерская с верстаками и инструментами" priority className="absolute inset-0 w-full h-full object-cover opacity-[.56]" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#231a15]/95 via-[#2a1f18]/75 to-[#2a1f18]/20" />
      <div className="paper-grain absolute inset-0 opacity-20 pointer-events-none" />
      <div className="relative max-w-[1400px] mx-auto px-5 lg:px-10 min-h-[610px] lg:min-h-[690px] flex items-center">
        <div className="max-w-[760px] py-20 sm:py-28 reveal">
          <p className="flex items-center gap-3 text-[10px] uppercase tracking-[.26em] text-[#e1b978] font-medium mb-7"><span className="w-8 border-t border-[#e1b978]/70" /> Омск и Омская область</p>
          <h1 className="serif text-[clamp(3.4rem,8vw,7.3rem)] leading-[.98] tracking-[-.055em] font-medium">Дерево.<br /><em className="font-medium">Руки.</em><br />Тёплый дом.</h1>
          <p className="mt-7 max-w-md text-sm sm:text-base leading-7 text-[#f4e7d3]/80">Вещи, сделанные мастерами рядом. С вниманием к материалу, к делу и к тому, как они будут жить у вас.</p>
          <div className="mt-9 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <Link to="/catalog" className="inline-flex items-center gap-3 bg-[#d4a35f] text-[#33231a] rounded-full px-7 py-4 text-sm font-semibold hover:bg-[#e2b875] transition-colors" data-testid="link-hero-catalog">Найти свою вещь <ArrowUpRight size={16} /></Link>
            <Link to="/masters" className="text-sm text-[#f3e6d2]/85 border-b border-[#f3e6d2]/40 pb-1.5 hover:text-white hover:border-white transition-colors" data-testid="link-hero-makers">Познакомиться с мастерами</Link>
          </div>
          <div className="mt-14 flex items-center gap-4 text-xs text-[#f3e6d2]/60"><div className="flex -space-x-2">{makers.slice(0,3).map((maker) => <SiteImage key={maker.slug} src={maker.image} alt="" className="w-8 h-8 rounded-full object-cover border-2 border-[#30241e]" />)}</div><span>Мастера Омска и области</span></div>
        </div>
        <div className="hidden lg:block absolute right-10 bottom-12 text-[#f3e6d2]/60"><span className="text-[9px] tracking-[.2em] uppercase inline-flex items-center gap-3">Листайте к историям <ArrowDown size={15} /></span></div>
      </div>
      <div className="absolute right-[7%] top-[16%] hidden xl:flex flex-col items-center gap-2 text-[#efd9b8]/70"><span className="h-12 w-px bg-[#efd9b8]/40" /><span className="text-[9px] tracking-[.24em] uppercase [writing-mode:vertical-rl]">работа с душой</span></div>
    </section>

    <section className="relative px-5 lg:px-10 py-20 lg:py-28 overflow-hidden">
      <div className="max-w-[1400px] mx-auto">
        <SectionHeading eyebrow="Найти своё" title="У каждого дерева — своя история" description="Восемь направлений, сотни оттенков и ни одной вещи, сделанной бездумно." href="/catalog" linkLabel="Весь каталог" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8 lg:gap-x-6 lg:gap-y-10">
          {categories.map((category, i) => <Link key={category.slug} to={`/category/${category.slug}`} className={`group ${i === 0 ? 'md:col-span-2' : ''}`} data-testid={`link-category-${category.slug}`}>
            <div className={`relative overflow-hidden bg-secondary/60 ${i === 0 ? 'aspect-[1.6] md:aspect-[1.8]' : 'aspect-[.94]'}`}>
              <SiteImage src={category.image} alt={category.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.045]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2b211b]/75 via-transparent to-transparent" />
              <span className="absolute left-4 bottom-4 sm:left-5 sm:bottom-5 text-white"><span className="block serif text-xl sm:text-2xl tracking-[-.02em]">{category.title}</span><span className="block text-[10px] mt-1 text-white/70">{category.count}</span></span>
              <span className="absolute right-4 bottom-4 rounded-full w-9 h-9 border border-white/70 bg-black/10 text-white flex items-center justify-center transition-all duration-300 group-hover:bg-white group-hover:text-[#34251b] group-hover:scale-105" aria-hidden="true" data-testid="category-navigation-arrow"><ArrowUpRight size={16} /></span>
            </div>
          </Link>)}
        </div>
      </div>
    </section>

    <section className="bg-[#e9dfce] dark:bg-[#342a22] py-20 lg:py-28 px-5 lg:px-10 transition-colors">
      <div className="max-w-[1400px] mx-auto">
        <SectionHeading eyebrow="Только что из мастерских" title="Новое в слободе" description="Изделия и цены приведены как примеры для портфолио-концепта." href="/catalog" linkLabel="Смотреть все вещи" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-9 lg:gap-x-6">{products.map((product, i) => <ProductCard key={product.slug} product={product} index={i} />)}</div>
      </div>
    </section>

    <section className="py-20 lg:py-28 px-5 lg:px-10">
      <div className="max-w-[1400px] mx-auto">
        <SectionHeading eyebrow="Знакомьтесь" title="Люди и их мастерские" description="Демонстрационные профили показывают, как могут выглядеть истории мастеров и их работы." href="/masters" linkLabel="Все мастера" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-6">
          {makers.map((maker) => <Link key={maker.slug} to={`/masters/${maker.slug}`} className="group" data-testid={`link-maker-${maker.slug}`}>
            <div className="overflow-hidden bg-secondary aspect-[.78] relative"><SiteImage src={maker.image} alt={maker.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" /><div className="absolute inset-0 bg-gradient-to-t from-[#1e1712]/65 to-transparent opacity-70" /><span className="absolute bottom-4 left-4 text-[9px] text-white/75 uppercase tracking-wider">{maker.years}</span></div>
            <h3 className="serif text-lg mt-3 group-hover:text-primary transition-colors">{maker.name}</h3><p className="text-xs text-muted-foreground mt-1">{maker.role}</p>
          </Link>)}
        </div>
      </div>
    </section>

    <section className="grid lg:grid-cols-[1.05fr_.95fr] min-h-[510px] bg-[#50382a] text-[#f5ead5] overflow-hidden">
      <div className="relative min-h-[340px] lg:min-h-full">
        <SiteImage src={heroImage} alt="Рабочий стол в мастерской, солнечный свет и инструменты" className="absolute inset-0 h-full w-full object-cover opacity-75" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#50382a]/50 hidden lg:block" />
        <div className="absolute left-6 bottom-6 lg:left-10 lg:bottom-10 border border-white/30 px-4 py-3 backdrop-blur-sm text-[10px] tracking-[.18em] uppercase">Мастерские Омска и области</div>
      </div>
      <div className="relative px-6 sm:px-12 lg:px-16 py-16 lg:py-20 flex flex-col justify-center">
        <p className="text-[10px] uppercase tracking-[.22em] text-[#e3b775] mb-5">Почему мы здесь</p>
        <h2 className="serif text-4xl sm:text-5xl lg:text-[58px] leading-[1.04] tracking-[-.04em] max-w-xl">Не просто дерево.<br /><em>Чья-то жизнь.</em></h2>
        <p className="mt-6 text-sm leading-7 text-[#f5ead5]/75 max-w-lg">Слобода — это место встречи людей, которые умеют слушать материал. Здесь не торопятся. Сначала выбирают доску, чувствуют её вес, ищут рисунок. Потом появляются вещи, которым хочется найти место в доме — и оставить там надолго.</p>
        <p className="mt-4 text-sm leading-7 text-[#f5ead5]/75 max-w-lg">Мы собрали рядом мастеров Омска и области, чтобы у настоящей ручной работы был свой адрес. И чтобы вы знали, чьи руки создали вашу вещь.</p>
        <Link to="/blog" className="mt-8 inline-flex items-center gap-3 text-sm border-b border-[#d8ad72]/60 pb-2 self-start hover:text-[#e3b775]" data-testid="link-story">Узнать нашу историю <ArrowRight size={16} /></Link>
        <div className="absolute right-7 top-8 hidden sm:block text-[9px] uppercase tracking-[.24em] text-[#f5ead5]/30 [writing-mode:vertical-rl]">место для своих вещей</div>
      </div>
    </section>

    <section className="py-20 lg:py-28 px-5 lg:px-10">
      <div className="max-w-[1400px] mx-auto grid lg:grid-cols-[.85fr_1.15fr] gap-10 lg:gap-20 items-center">
        <div className="relative">
          <p className="text-[10px] uppercase tracking-[.22em] text-primary font-semibold mb-4">Есть идея?</p>
          <h2 className="serif text-4xl sm:text-5xl lg:text-[60px] leading-[1.03] tracking-[-.045em]">Давайте<br />придумаем<br /><em>вместе.</em></h2>
          <p className="max-w-sm mt-6 text-sm leading-7 text-muted-foreground">Мебель под ваш угол, подарок с особенным смыслом или вещь, которую давно не найти в магазине. Найдём мастера — и начнём с разговора.</p>
          <Link to="/custom-order" className="inline-flex items-center gap-3 mt-8 bg-primary text-primary-foreground rounded-full px-7 py-4 text-sm hover:opacity-90 transition-opacity" data-testid="link-custom-main">Рассказать о задумке <ArrowUpRight size={16} /></Link>
        </div>
        <div className="relative aspect-[1.3] sm:aspect-[1.55] bg-secondary overflow-hidden">
          <SiteImage src={products[0].image} alt="Деревянный предмет в интерьере" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1d1612]/60 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 sm:bottom-8 sm:left-8 text-white"><p className="serif text-2xl sm:text-3xl">Не по шаблону.</p><p className="text-xs mt-1.5 text-white/75">По вашим меркам и вашему ритму.</p></div>
          <span className="absolute top-5 right-5 text-white/75 border border-white/35 rounded-full w-10 h-10 flex items-center justify-center"><MoveRight size={17} /></span>
        </div>
      </div>
    </section>

    <section className="bg-[#ded1bd] dark:bg-[#2d251f] py-20 lg:py-24 px-5 lg:px-10">
      <div className="max-w-[1400px] mx-auto grid lg:grid-cols-[.7fr_1.3fr] gap-10 items-center">
        <div><p className="text-[10px] uppercase tracking-[.22em] text-primary font-semibold mb-4">Слова, которые греют</p><h2 className="serif text-4xl sm:text-5xl tracking-[-.04em]">Уже дома</h2><p className="text-sm text-muted-foreground leading-6 mt-4 max-w-sm">Демо-отзывы показывают, как раздел будет выглядеть после наполнения.</p>
          <div className="flex gap-2 mt-8"><button onClick={() => setReviewIndex((reviewIndex + reviews.length - 1) % reviews.length)} className="w-10 h-10 rounded-full border border-foreground/20 flex items-center justify-center hover:bg-background/50" aria-label="Предыдущий отзыв" data-testid="button-review-prev"><ArrowRight size={16} className="rotate-180" /></button><button onClick={() => setReviewIndex((reviewIndex + 1) % reviews.length)} className="w-10 h-10 rounded-full border border-foreground/20 flex items-center justify-center hover:bg-background/50" aria-label="Следующий отзыв" data-testid="button-review-next"><ArrowRight size={16} /></button><span className="text-xs text-muted-foreground self-center ml-2">{String(reviewIndex + 1).padStart(2, '0')} / {String(reviews.length).padStart(2, '0')}</span></div>
        </div>
        <div className="relative border-l border-primary/40 pl-7 sm:pl-12 py-3">
          <div className="flex gap-1 text-primary mb-5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={13} fill="currentColor" strokeWidth={0} />)}</div>
          <blockquote className="serif text-2xl sm:text-3xl lg:text-[38px] leading-[1.3] tracking-[-.025em] max-w-3xl min-h-[150px]">«{review.quote}»</blockquote>
          <div className="mt-7"><p className="text-sm font-semibold">{review.name}</p><p className="text-xs text-muted-foreground mt-1">{review.detail}</p></div>
        </div>
      </div>
    </section>

    <section className="py-20 lg:py-28 px-5 lg:px-10">
      <div className="max-w-[1400px] mx-auto">
        <SectionHeading eyebrow="Записки из мастерской" title="Чуть больше о дереве" description="Статьи о выборе древесины, уходе за изделиями и омском ремесле." href="/blog" linkLabel="Все истории" />
        <div className="grid items-stretch sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {journalArticles.map((article) => <Link key={article.slug} to={`/blog/${article.slug}`} className="group flex h-full flex-col" data-testid={`link-article-${article.slug}`}>
            <div className="aspect-[1.22] overflow-hidden bg-secondary"><SiteImage src={article.image} alt={article.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" /></div>
            <time dateTime={article.publishedAt} className="mt-4 text-[10px] uppercase tracking-[.16em] text-muted-foreground">{article.date}</time><h3 className="serif text-xl leading-snug mt-2 group-hover:text-primary transition-colors">{article.title}</h3><span className="text-xs inline-flex items-center gap-2 mt-auto pt-4 text-primary">Читать <ArrowUpRight size={13} /></span>
          </Link>)}
        </div>
      </div>
    </section>

    <section className="bg-[#c88e4f] text-[#34251b] px-5 lg:px-10 py-11">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div><p className="text-[9px] uppercase tracking-[.22em] opacity-70 mb-2">Из Омска — с теплом</p><p className="serif text-2xl sm:text-3xl">Вещи, которые хочется передавать дальше.</p></div>
        <Link to="/catalog" className="inline-flex items-center gap-3 border border-[#34251b]/40 rounded-full px-6 py-3 text-sm self-start md:self-auto hover:bg-[#34251b] hover:text-[#f6ecdc] transition-colors" data-testid="link-bottom-catalog">Смотреть мастерские <ArrowRight size={15} /></Link>
      </div>
    </section>

    <section className="bg-background px-5 lg:px-10 py-14">
      <div className="max-w-[1400px] mx-auto grid lg:grid-cols-[.7fr_1.3fr] gap-8 md:items-start">
        <div>
          <p className="text-[10px] uppercase tracking-[.2em] text-primary mb-2">Живём и работаем здесь</p>
          <h2 className="serif text-3xl">Омск — наша мастерская</h2>
          <div className="flex flex-col sm:flex-row lg:flex-col gap-5 sm:gap-9 lg:gap-4 text-sm mt-6">
            <span className="flex items-start gap-2"><MapPin size={17} className="text-primary mt-0.5" /><span>{siteSettings.address}<br /><small className="text-muted-foreground">{siteSettings.contactNote}</small></span></span>
            {siteSettings.phone && <a className="text-muted-foreground" href={`tel:${siteSettings.phone.replace(/[^\d+]/g, '')}`}>{siteSettings.phone}</a>}
            {siteSettings.email && <a className="text-muted-foreground" href={`mailto:${siteSettings.email}`}>{siteSettings.email}</a>}
          </div>
        </div>
        <div className="w-full overflow-hidden border border-border bg-secondary" data-testid="workshop-map">
          <a href={`https://2gis.ru/omsk/search/${encodeURIComponent(siteSettings.address)}`} target="_blank" rel="noreferrer" className="group relative flex h-[300px] w-full flex-col justify-between overflow-hidden p-5 text-foreground sm:h-[380px]" aria-label="Открыть пример адреса мастерской в 2ГИС">
            <span className="absolute inset-0 opacity-70" style={{ backgroundImage: 'linear-gradient(28deg, transparent 47%, rgba(154,112,69,.28) 48%, rgba(154,112,69,.28) 50%, transparent 51%), linear-gradient(145deg, transparent 39%, rgba(154,112,69,.18) 40%, rgba(154,112,69,.18) 42%, transparent 43%), linear-gradient(90deg, rgba(154,112,69,.12) 1px, transparent 1px), linear-gradient(rgba(154,112,69,.12) 1px, transparent 1px)', backgroundSize: 'auto, auto, 42px 42px, 42px 42px' }} />
            <span className="relative flex items-center justify-between gap-3"><span className="rounded-full bg-background/90 px-3 py-2 text-[10px] font-semibold uppercase tracking-[.16em]">2ГИС · Омск</span><span className="rounded-full border border-border bg-background/90 px-3 py-2 text-xs">Демо-адрес</span></span>
            <span className="relative mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-xl transition-transform group-hover:-translate-y-1"><MapPin size={24} /></span>
            <span className="relative flex items-end justify-between gap-4"><span><strong className="block text-sm sm:text-base">{siteSettings.address}</strong><small className="mt-1 block text-xs text-muted-foreground">Адрес приведён для примера, мастерская здесь не подтверждена</small></span><span className="shrink-0 rounded-full bg-primary px-4 py-2 text-xs text-primary-foreground">Открыть 2ГИС ↗</span></span>
          </a>
        </div>
      </div>
    </section>
  </main>;
}
