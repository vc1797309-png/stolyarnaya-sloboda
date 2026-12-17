import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { PageMeta } from '@/components/page-meta';
import { siteSettings } from '@/data/site-settings';
import { heroImage } from '@/data/home-data';
import { SiteImage } from '@/components/site-image';

export default function PlaceholderPage() {
  return <main className="mx-auto max-w-[1400px] px-5 lg:px-10 py-10 sm:py-16">
    <PageMeta title="Контакты мастерской — Столярная слобода" description="Условное расположение мастерской в Омске и важное о концепт-проекте: контакты нужно согласовать перед реальным запуском." image={heroImage} />
    <div className="max-w-3xl">
      <p className="text-[10px] uppercase tracking-[.22em] text-primary font-semibold">Столярная слобода · Омск</p>
      <h1 className="serif text-4xl sm:text-6xl tracking-[-.035em] mt-3">Контакты мастерской</h1>
      <p className="text-muted-foreground text-base leading-7 mt-5">Это демонстрационный сайт для портфолио. Здесь показан только условный центр Омска — адрес, телефон и график работы мастерской ещё предстоит согласовать.</p>
    </div>
    <section className="grid md:grid-cols-[.85fr_1.15fr] gap-7 lg:gap-12 mt-10 items-stretch">
      <div className="border border-border bg-card p-6 sm:p-8">
        <MapPin className="text-primary" size={22} strokeWidth={1.5} />
        <h2 className="serif text-2xl mt-5">Где находится мастерская</h2>
        <p className="text-sm mt-3">{siteSettings.address}</p>
        <p className="text-sm leading-6 text-muted-foreground mt-4">{siteSettings.contactNote}</p>
        <p className="text-xs leading-5 text-muted-foreground mt-5 border-t border-border pt-4">В концепте не указаны реальные телефон, электронная почта или режим работы. Не используйте эти сведения для планирования визита.</p>
        <div className="flex flex-wrap gap-3 mt-7">
          <Link to="/catalog" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm text-primary-foreground" data-testid="link-contacts-catalog">Посмотреть каталог <ArrowUpRight size={15} /></Link>
          <Link to="/custom-order" className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm hover:border-primary" data-testid="link-contacts-custom-order">Создать заявку</Link>
        </div>
        <p className="text-xs text-muted-foreground mt-4">Заявка из конструктора сохраняется только в браузере и не отправляется мастерской.</p>
      </div>
      <div className="min-h-[320px] overflow-hidden border border-border bg-secondary" data-testid="contacts-map">
        <a href={`https://2gis.ru/omsk/search/${encodeURIComponent(siteSettings.address)}`} target="_blank" rel="noreferrer" className="group relative flex min-h-[320px] h-full flex-col justify-between overflow-hidden p-5 text-foreground" aria-label="Открыть пример адреса мастерской в 2ГИС">
          <span className="absolute inset-0 opacity-70" style={{ backgroundImage: 'linear-gradient(28deg, transparent 47%, rgba(154,112,69,.28) 48%, rgba(154,112,69,.28) 50%, transparent 51%), linear-gradient(145deg, transparent 39%, rgba(154,112,69,.18) 40%, rgba(154,112,69,.18) 42%, transparent 43%), linear-gradient(90deg, rgba(154,112,69,.12) 1px, transparent 1px), linear-gradient(rgba(154,112,69,.12) 1px, transparent 1px)', backgroundSize: 'auto, auto, 42px 42px, 42px 42px' }} />
          <span className="relative self-start rounded-full bg-background/90 px-3 py-2 text-[10px] font-semibold uppercase tracking-[.16em]">2ГИС · Омск</span>
          <span className="relative mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-xl transition-transform group-hover:-translate-y-1"><MapPin size={24} /></span>
          <span className="relative flex items-end justify-between gap-4"><span><strong className="block">{siteSettings.address}</strong><small className="mt-1 block text-xs text-muted-foreground">Демонстрационная точка, не адрес мастерской</small></span><span className="shrink-0 rounded-full bg-primary px-4 py-2 text-xs text-primary-foreground">Открыть ↗</span></span>
        </a>
      </div>
    </section>
    <div className="mt-10 aspect-[2.4] max-h-[320px] overflow-hidden bg-secondary hidden sm:block">
      <SiteImage src={heroImage} alt="Рабочая зона омской мастерской, демонстрационная фотография" className="w-full h-full object-cover" />
    </div>
  </main>;
}
