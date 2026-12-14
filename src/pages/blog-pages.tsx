import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { journalArticles } from '@/data/article-data';
import { PageMeta } from '@/components/page-meta';
import { LocalPageHeading, pageFrame } from './local-page-shared';

export function BlogPage() {
  return (
    <main className={pageFrame}>
      <LocalPageHeading title="Журнал мастерских — Столярная слобода" description="Истории омских столяров о выборе дерева, уходе за изделиями и резьбе." />
      <h1 className="serif text-4xl sm:text-6xl mt-3">Журнал мастерских</h1>
      <p className="mt-4 text-sm text-muted-foreground max-w-2xl">Практические заметки и истории о вещах, которые создаются руками.</p>
      <div className="grid auto-rows-fr items-stretch md:grid-cols-2 gap-x-7 gap-y-12 mt-10">
        {journalArticles.map((article, index) => (
          <article key={article.slug} className={`h-full ${index === 0 ? 'md:col-span-2 grid md:grid-cols-2 gap-6 items-stretch' : 'flex flex-col'}`}>
            <Link to={`/blog/${article.slug}`} className={index === 0 ? '' : 'block'} data-testid={`link-blog-photo-${article.slug}`}><img src={article.image} alt={article.title} className="w-full aspect-[1.45] object-cover" /></Link>
            <div className="flex flex-1 flex-col pt-4">
              <time dateTime={article.publishedAt} className="text-[10px] uppercase tracking-[.18em] text-primary">{article.date}</time>
              <h2 className="serif text-2xl sm:text-3xl mt-2"><Link to={`/blog/${article.slug}`} data-testid={`link-blog-title-${article.slug}`}>{article.title}</Link></h2>
              <p className="text-sm text-muted-foreground leading-6 mt-3">{article.intro}</p>
              <Link to={`/blog/${article.slug}`} className="inline-flex items-center gap-2 mt-auto pt-5 text-sm underline" data-testid={`link-blog-read-${article.slug}`}>Читать статью <ArrowRight size={14} /></Link>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

export function ArticlePage() {
  const { slug = '' } = useParams();
  const article = journalArticles.find(item => item.slug === slug);
  if (!article) return (
    <main className={pageFrame}>
      <LocalPageHeading title="Статья не найдена — Журнал Столярной слободы" description="В журнале мастерских нет статьи с таким адресом." />
      <h1 className="serif text-4xl mt-3">Статья не найдена</h1>
      <Link to="/blog" className="underline mt-5 inline-block" data-testid="link-article-not-found-blog">К журналу</Link>
    </main>
  );
  const siteUrl = import.meta.env.VITE_SITE_URL as string | undefined;
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.intro,
    image: article.image,
    datePublished: article.publishedAt,
    author: { '@type': 'Organization', name: 'Столярная слобода' },
    mainEntityOfPage: siteUrl ? `${siteUrl.replace(/\/$/, '')}/blog/${article.slug}` : undefined,
  };
  return (
    <main className="mx-auto max-w-4xl px-5 py-10 sm:py-16">
      <PageMeta title={`${article.title} — Журнал Столярной слободы`} description={article.intro} type="article" image={article.image} />
      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      <article>
        <p className="text-[10px] uppercase tracking-[.2em] text-primary"><time dateTime={article.publishedAt}>{article.date}</time> · Журнал мастерских</p>
        <h1 className="serif text-4xl sm:text-6xl mt-3">{article.title}</h1>
        <p className="text-lg leading-8 text-muted-foreground mt-5">{article.intro}</p>
        <img src={article.image} alt={article.title} className="w-full aspect-[1.65] object-cover mt-8" loading="lazy" />
        <div className="prose prose-stone max-w-none mt-8">{article.body.map((paragraph, index) => <p key={index} className="text-base leading-8 text-foreground/80">{paragraph}</p>)}</div>
      </article>
      <section className="mt-14 border-t border-border pt-8">
        <h2 className="serif text-3xl">Ещё из журнала</h2>
        <div className="grid sm:grid-cols-3 gap-5 mt-5">{journalArticles.filter(item => item.slug !== article.slug).slice(0, 3).map(item => (
          <Link key={item.slug} to={`/blog/${item.slug}`} className="group" data-testid={`link-related-article-${item.slug}`}>
            <img src={item.image} alt={item.title} className="w-full aspect-[1.4] object-cover" />
            <span className="serif text-lg block mt-3 group-hover:text-primary">{item.title}</span>
          </Link>
        ))}</div>
      </section>
    </main>
  );
}
