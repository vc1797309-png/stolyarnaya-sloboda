import { useState } from 'react';
import { Star } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Form } from '@/components/ui/form';
import { PageMeta } from '@/components/page-meta';
import { makers } from '@/data/market-data';
import { readLocal, writeLocal, STORAGE, type Review } from '@/data/local-store';
import { toast } from '@/hooks/use-toast';
import { inputStyle, pageFrame, productsNow, useLocalRefresh } from './local-page-shared';
import { russianCount } from '@/lib/russian-count';

type ReviewFormData = { review: string };
type DisplayReview = Review & { demo?: boolean };

const demoReviews: DisplayReview[] = [
  { id: 'demo-review-anna-board', productSlug: 'doska-ladnaya', maker: 'Анна Рощина', name: 'Екатерина М.', rating: 5, text: 'Покупала разделочную доску у Анны. Видно, что вещь делали не на скорость: дерево гладкое, рисунок красивый, рука сама к ней тянется.', createdAt: '2025-03-12T10:00:00.000Z', demo: true },
  { id: 'demo-review-ilya-stool', productSlug: 'taburet-masterskoy', maker: 'Павел Климов', name: 'Александр П.', rating: 5, text: 'Наконец-то нашёл подарок, в котором есть история. Павел показал фото процесса и привёз табурет сам. Очень по-домашнему.', createdAt: '2025-02-28T10:00:00.000Z', demo: true },
  { id: 'demo-review-marina-fox', productSlug: 'lis-kuzya', maker: 'Марина Соколова', name: 'Ольга С.', rating: 5, text: 'Заказали игрушку для дочки — теперь лис живёт на полке рядом с кроватью. Спасибо мастерам за настоящее тепло.', createdAt: '2025-02-14T10:00:00.000Z', demo: true },
];

export default function ReviewsPage() {
  useLocalRefresh();
  const form = useForm<ReviewFormData>({ defaultValues: { review: '' } });
  const stored = readLocal<Review[]>(STORAGE.reviews, []);
  const [product, setProduct] = useState('');
  const [maker, setMaker] = useState('');
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const submitted: DisplayReview[] = stored.map(review => ({ ...review, demo: false }));
  const displayReviews = [...submitted, ...demoReviews];
  const shown = displayReviews.filter(review => (!product || review.productSlug === product) && (!maker || review.maker === maker));

  function saveReview() {
    const selected = productsNow().find(item => item.slug === product);
    const content = form.getValues('review').trim();
    if (!selected || name.trim().length < 2 || content.length < 8) {
      toast({ title: 'Проверьте поля отзыва', description: 'Выберите изделие, укажите имя и напишите не менее 8 символов.', variant: 'destructive' });
      return;
    }
    const next: Review[] = [{
      id: `rv-${Date.now()}`, productSlug: selected.slug, maker: selected.maker, name: name.trim(),
      rating, text: content, createdAt: new Date().toISOString(),
    }, ...stored];
    if (writeLocal(STORAGE.reviews, next)) {
      form.reset({ review: '' });
      setName('');
      toast({ title: 'Отзыв добавлен', description: 'Он сохранён в этом браузере.' });
    } else toast({ title: 'Не удалось сохранить отзыв', variant: 'destructive' });
  }

  return (
    <main className={pageFrame}>
      <PageMeta title="Отзывы — Столярная слобода" description="Отзывы о предметах ручной работы мастеров Омска." />
      <p className="text-[10px] uppercase tracking-[.2em] text-primary">Столярная слобода · Омск</p>
      <h1 className="serif text-4xl sm:text-6xl mt-3">Отзывы о вещах</h1>
      <div className="grid lg:grid-cols-[1fr_350px] gap-8 mt-9">
        <section>
          <p className="text-sm text-muted-foreground mb-4" data-testid="text-review-count">{russianCount(shown.length, ['отзыв', 'отзыва', 'отзывов'])}</p>
          <div className="flex flex-wrap gap-3 mb-6">
            <label className="text-xs">Изделие<select value={product} onChange={event => setProduct(event.target.value)} className={`${inputStyle} mt-1`} data-testid="filter-review-product"><option value="">Все изделия</option>{productsNow().map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>
            <label className="text-xs">Мастер<select value={maker} onChange={event => setMaker(event.target.value)} className={`${inputStyle} mt-1`} data-testid="filter-review-maker"><option value="">Все мастера</option>{makers.map(item => <option key={item.slug} value={item.name}>{item.name}</option>)}</select></label>
          </div>
          {shown.length ? shown.map(review => (
            <article key={review.id} className="border-t border-border py-5" data-testid={`review-${review.id}`}>
              <div className="flex justify-between gap-3"><h2 className="serif text-xl">{review.name}</h2><span aria-label={`Оценка ${review.rating} из 5`}>{review.rating}/5</span></div>
              <p className="text-xs text-muted-foreground mt-1">{productsNow().find(item => item.slug === review.productSlug)?.name} · {review.maker}</p>
              {review.demo && <p className="text-[10px] uppercase tracking-wider text-primary mt-2">Демонстрационный отзыв</p>}
              <p className="text-sm leading-6 mt-3">{review.text}</p>
            </article>
          )) : <p className="border border-dashed border-border p-8 text-sm text-muted-foreground">Пока нет отзывов для выбранного фильтра.</p>}
        </section>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(saveReview, () => toast({ title: 'Проверьте текст отзыва', description: 'Напишите не менее 8 символов.', variant: 'destructive' }))} className="bg-secondary/60 p-6 h-fit space-y-4">
            <h2 className="serif text-2xl">Оставить отзыв</h2>
            <label className="block text-sm">Изделие<select required value={product} onChange={event => setProduct(event.target.value)} className={`${inputStyle} mt-2`} data-testid="select-review-product"><option value="">Выберите изделие</option>{productsNow().map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>
            <label className="block text-sm">Ваше имя<input required value={name} onChange={event => setName(event.target.value)} className={`${inputStyle} mt-2`} data-testid="input-review-name" /></label>
            <fieldset>
              <legend className="text-sm">Оценка</legend>
              <div className="flex gap-1 mt-2" role="group" aria-label="Оценка от 1 до 5">
                {[1, 2, 3, 4, 5].map(value => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={rating === value}
                    aria-label={`${value} из 5 звёзд`}
                    onClick={() => setRating(value)}
                    data-testid={`button-review-rating-${value}`}
                    className="p-1"
                  >
                    <Star size={22} className={value <= rating ? 'fill-accent text-accent' : 'text-muted-foreground'} />
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="block text-sm">Текст отзыва<textarea required minLength={8} {...form.register('review')} rows={5} className={`${inputStyle} mt-2`} data-testid="input-review-text" /></label>
            <button className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm text-primary-foreground" data-testid="button-submit-review">Опубликовать локально</button>
            <p className="text-xs text-muted-foreground">Отзыв сохраняется только в этом браузере.</p>
          </form>
        </Form>
      </div>
    </main>
  );
}
