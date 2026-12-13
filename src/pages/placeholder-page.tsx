import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Hammer } from 'lucide-react';
import { PageMeta } from '@/components/page-meta';

const labels: Record<string, { title: string; intro: string }> = {
  '/cart': { title: 'Корзина не входит в эту версию', intro: 'Оформление покупок сейчас недоступно. Каталог и избранное работают как демонстрационные витрины.' },
  '/compare': { title: 'Сравнение вещей', intro: 'Скоро здесь можно будет сравнить материалы, размеры и характер изделий.' },
  '/blog': { title: 'Журнал мастерских', intro: 'Истории о дереве, людях и вещах, которые остаются надолго.' },
  '/contacts': { title: 'Мы в Омске', intro: 'Загляните в гости, позвоните или напишите. Мы всегда рады поговорить о дереве.' },
  '/account': { title: 'Личный кабинет', intro: 'Ваши заказы, избранное и адреса будут собраны в одном месте.' },
  '/admin': { title: 'Мастерская слободы', intro: 'Внутренний раздел команды. Управление каталогом появится на следующем этапе.' },
};
export default function PlaceholderPage() {
  const { pathname: path } = useLocation();
  const base = path.split('/').slice(0, 2).join('/') || '/';
  const content = labels[base] || (path.startsWith('/blog/') ? { title: 'Из журнала мастерских', intro: 'Эта история уже готовится к публикации.' } : { title: 'Раздел не найден', intro: 'Проверьте адрес страницы или вернитесь к каталогу.' });
  return <main className="min-h-[64vh] flex items-center justify-center px-5 py-20 paper-grain">
    <section className="max-w-2xl text-center">
      <PageMeta title={`${content.title} — Столярная слобода`} description={content.intro}/>
      <div className="mx-auto mb-7 w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center"><Hammer size={24} strokeWidth={1.5} /></div>
      <p className="text-[10px] uppercase tracking-[.22em] text-primary font-semibold mb-4">Демонстрационный раздел</p>
      <h1 className="serif text-4xl sm:text-6xl tracking-[-.035em]">{content.title}</h1>
      <p className="text-muted-foreground text-base leading-7 max-w-lg mx-auto mt-5">{content.intro}</p>
      {path === '/contacts' && <div className="my-8 py-6 border-y border-border text-sm leading-7"><p>Омск, Россия</p><p>Адрес, часы работы и контакты мастерской будут добавлены после согласования.</p></div>}
      <Link to="/" className="flex justify-center items-center gap-2 text-sm mt-8 hover:text-primary" data-testid="link-placeholder-back"><ArrowLeft size={15} /> На главную</Link>
    </section>
  </main>;
}
