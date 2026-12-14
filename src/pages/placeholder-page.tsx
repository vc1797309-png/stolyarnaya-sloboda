import { Link } from 'react-router-dom';
import { ArrowLeft, Hammer } from 'lucide-react';
import { PageMeta } from '@/components/page-meta';
import { siteSettings } from '@/data/site-settings';

const contactPage = {
  title: 'Контакты мастерской',
  intro: 'Демонстрационная контактная страница мастерской в Омске.',
};
export default function PlaceholderPage() {
  return <main className="min-h-[64vh] flex items-center justify-center px-5 py-20 paper-grain">
    <section className="max-w-2xl text-center">
      <PageMeta title={`${contactPage.title} — Столярная слобода`} description={contactPage.intro}/>
      <div className="mx-auto mb-7 w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center"><Hammer size={24} strokeWidth={1.5} /></div>
      <p className="text-[10px] uppercase tracking-[.22em] text-primary font-semibold mb-4">Демонстрационный раздел</p>
      <h1 className="serif text-4xl sm:text-6xl tracking-[-.035em]">{contactPage.title}</h1>
      <p className="text-muted-foreground text-base leading-7 max-w-lg mx-auto mt-5">{contactPage.intro}</p>
      <div className="my-8 py-6 border-y border-border text-sm leading-7"><p>{siteSettings.address}</p><p>{siteSettings.contactNote}</p></div>
      <Link to="/" className="flex justify-center items-center gap-2 text-sm mt-8 hover:text-primary" data-testid="link-placeholder-back"><ArrowLeft size={15} /> На главную</Link>
    </section>
  </main>;
}
