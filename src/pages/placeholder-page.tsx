import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Hammer } from 'lucide-react';

const labels: Record<string, { title: string; intro: string }> = {
  '/catalog': { title: 'Вещи с характером', intro: 'Каталог мастеров уже собирается. Скоро здесь можно будет найти ту самую вещь для дома.' },
  '/masters': { title: 'Люди за работой', intro: 'Знакомим с мастерами, которые превращают дерево в вещи с историей.' },
  '/custom-order': { title: 'Вещь, которой ещё нет', intro: 'Расскажите, что хочется создать. Мы найдём мастера, с которым ваша идея обретёт форму.' },
  '/cart': { title: 'Ваша корзина', intro: 'Покупки появятся здесь, когда откроется каталог.' },
  '/favorites': { title: 'Вещи, которые нравятся', intro: 'Сохраняйте находки — они будут ждать вас здесь.' },
  '/compare': { title: 'Сравнение вещей', intro: 'Скоро здесь можно будет сравнить материалы, размеры и характер изделий.' },
  '/blog': { title: 'Журнал мастерских', intro: 'Истории о дереве, людях и вещах, которые остаются надолго.' },
  '/contacts': { title: 'Мы в Омске', intro: 'Загляните в гости, позвоните или напишите. Мы всегда рады поговорить о дереве.' },
  '/account': { title: 'Личный кабинет', intro: 'Ваши заказы, избранное и адреса будут собраны в одном месте.' },
  '/admin': { title: 'Мастерская слободы', intro: 'Внутренний раздел команды. Управление каталогом появится на следующем этапе.' },
};
export default function PlaceholderPage() {
  const { pathname: path } = useLocation();
  const base = path.split('/').slice(0, 2).join('/') || '/';
  const content = labels[base] || (path.startsWith('/category/') ? { title: 'Категория мастерской', intro: 'В этой подборке будут собраны изделия мастеров Омска и области.' } : path.startsWith('/product/') ? { title: 'Вещь с историей', intro: 'Карточка изделия будет доступна в следующем этапе проекта.' } : path.startsWith('/masters/') ? { title: 'Мастерская', intro: 'Скоро здесь появится история мастера и его работы.' } : path.startsWith('/blog/') ? { title: 'Из журнала мастерских', intro: 'Эта история уже готовится к публикации.' } : labels['/catalog']);
  return <main className="min-h-[64vh] flex items-center justify-center px-5 py-20 paper-grain">
    <section className="max-w-2xl text-center">
      <div className="mx-auto mb-7 w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center"><Hammer size={24} strokeWidth={1.5} /></div>
      <p className="text-[10px] uppercase tracking-[.22em] text-primary font-semibold mb-4">Скоро в слободе</p>
      <h1 className="serif text-4xl sm:text-6xl tracking-[-.035em]">{content.title}</h1>
      <p className="text-muted-foreground text-base leading-7 max-w-lg mx-auto mt-5">{content.intro}</p>
      {path === '/contacts' && <div className="my-8 py-6 border-y border-border text-sm leading-7"><p>Омск, Россия</p><p>Адрес, часы работы и контакты мастерской будут добавлены после согласования.</p></div>}
      {path === '/custom-order' && <Link to="/contacts" className="inline-flex mt-8 bg-primary text-primary-foreground rounded-full px-6 py-3 text-sm items-center gap-2" data-testid="link-custom-contact">Обсудить идею <ArrowUpRight size={15} /></Link>}
      <Link to="/" className="flex justify-center items-center gap-2 text-sm mt-8 hover:text-primary" data-testid="link-placeholder-back"><ArrowLeft size={15} /> На главную</Link>
    </section>
  </main>;
}
