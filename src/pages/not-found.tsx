import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageMeta } from '@/components/page-meta';
export default function NotFoundPage() {
  return <main className="min-h-[70vh] flex items-center justify-center px-5 paper-grain"><PageMeta title="Страница не найдена — Столярная слобода" description="Такой страницы нет. Вернитесь в каталог изделий или на главную страницу мастерских."/><div className="text-center max-w-lg">
    <p className="serif text-[120px] leading-none text-primary/25">404</p>
    <p className="text-[10px] uppercase tracking-[.23em] text-primary font-semibold mt-3">Здесь пока пусто</p>
    <h1 className="serif text-4xl mt-3">Кажется, мы свернули не туда</h1>
    <p className="text-muted-foreground mt-4 leading-6">Страница потерялась среди стружек. Вернёмся в мастерскую?</p>
    <Link to="/" className="inline-flex items-center gap-2 mt-7 bg-primary text-primary-foreground px-6 py-3 rounded-full text-sm" data-testid="link-not-found-home"><ArrowLeft size={15} /> На главную</Link>
  </div></main>;
}
