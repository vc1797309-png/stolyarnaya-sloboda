import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Form } from '@/components/ui/form';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { money, type Product } from '@/data/market-data';
import { readLocal, writeLocal, STORAGE, type CartLine, type Order } from '@/data/local-store';
import { toast } from '@/hooks/use-toast';
import { buttonStyle, LocalPageHeading, pageFrame, productsNow, useLocalRefresh } from './local-page-shared';

function readCart() {
  return readLocal<CartLine[]>(STORAGE.cart, []);
}

export function CartPage() {
  useLocalRefresh();
  const items = readCart().map(line => ({ line, product: productsNow().find(p => p.slug === line.slug) }))
    .filter((item): item is { line: CartLine; product: Product } => Boolean(item.product));
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.line.quantity, 0);

  function changeQuantity(slug: string, quantity: number) {
    const product = productsNow().find(item => item.slug === slug);
    const next = readCart().map(item => item.slug === slug
      ? { ...item, quantity: product?.availability === 'Единственный экземпляр' ? 1 : Math.max(1, quantity) }
      : item);
    if (writeLocal(STORAGE.cart, next)) toast({ title: 'Корзина обновлена' });
    else toast({ title: 'Не удалось сохранить изменения', variant: 'destructive' });
  }

  function removeItem(slug: string) {
    if (writeLocal(STORAGE.cart, readCart().filter(item => item.slug !== slug))) toast({ title: 'Изделие удалено из корзины' });
    else toast({ title: 'Не удалось сохранить изменения', variant: 'destructive' });
  }

  return (
    <main className={pageFrame}>
      <LocalPageHeading title="Корзина — Столярная слобода" description="Изделия омских мастеров в вашей корзине. Проверьте количество и перейдите к оформлению заказа." />
      <h1 className="serif text-4xl sm:text-6xl mt-3">Корзина</h1>
      {!items.length ? (
        <section className="mt-10 border border-dashed border-border py-16 text-center">
          <ShoppingBag className="mx-auto text-primary" size={28} />
          <h2 className="serif text-2xl mt-4">Здесь пока пусто</h2>
          <p className="mt-2 text-sm text-muted-foreground">Выберите вещь из каталога — корзина сохранится в этом браузере.</p>
          <Link to="/catalog" className={`${buttonStyle} mt-6`} data-testid="link-cart-catalog">Перейти в каталог</Link>
        </section>
      ) : (
        <div className="grid lg:grid-cols-[1fr_330px] gap-8 mt-9">
          <section className="divide-y divide-border border-y border-border">
            {items.map(({ product, line }) => (
              <article key={line.slug} className="grid grid-cols-[86px_1fr] sm:grid-cols-[120px_1fr_auto] gap-4 py-5 items-center" data-testid={`cart-item-${line.slug}`}>
                <Link to={`/product/${product.slug}`} data-testid={`link-cart-product-${line.slug}`}>
                  <img src={product.images[0]} alt={product.name} className="w-full aspect-square object-cover" />
                </Link>
                <div>
                  <Link to={`/product/${product.slug}`} className="serif text-xl hover:text-primary" data-testid={`link-cart-title-${line.slug}`}>{product.name}</Link>
                  <p className="text-xs text-muted-foreground mt-1">{product.maker} · {product.wood}</p>
                  <p className="font-semibold mt-3">{money(product.price)}</p>
                  <div className="flex items-center gap-3 mt-3">
                    <button aria-label="Уменьшить количество" data-testid={`button-quantity-minus-${line.slug}`} disabled={product.availability === 'Единственный экземпляр' || line.quantity <= 1} className="border border-border p-2 disabled:opacity-30" onClick={() => changeQuantity(line.slug, line.quantity - 1)}><Minus size={14} /></button>
                    <span data-testid={`text-quantity-${line.slug}`}>{line.quantity}</span>
                    <button aria-label="Увеличить количество" data-testid={`button-quantity-plus-${line.slug}`} disabled={product.availability === 'Единственный экземпляр'} className="border border-border p-2 disabled:opacity-30" onClick={() => changeQuantity(line.slug, line.quantity + 1)}><Plus size={14} /></button>
                    {product.availability === 'Единственный экземпляр' && <span className="text-xs text-muted-foreground">Один экземпляр</span>}
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1 flex sm:flex-col items-center sm:items-end justify-between gap-5">
                  <strong>{money(product.price * line.quantity)}</strong>
                  <button className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-destructive" onClick={() => removeItem(line.slug)} data-testid={`button-remove-${line.slug}`}><Trash2 size={15} />Удалить</button>
                </div>
              </article>
            ))}
          </section>
          <aside className="bg-secondary/60 p-6 h-fit">
            <h2 className="serif text-2xl">Итого</h2>
            <div className="flex justify-between border-b border-border py-4 text-sm"><span>Сумма изделий</span><strong>{money(subtotal)}</strong></div>
            <p className="text-xs leading-5 text-muted-foreground mt-4">Доставка будет рассчитана на следующем шаге. Оплаты на сайте нет — заказ сохранится только в этом браузере.</p>
            <Link to="/checkout" className={`${buttonStyle} w-full mt-6`} data-testid="link-cart-checkout">Оформить заказ <ArrowRight size={15} /></Link>
          </aside>
        </div>
      )}
    </main>
  );
}

const districts: Record<string, number> = { Центр: 250, 'Левый берег': 300, Заречье: 300, 'Советский округ': 350, 'Ленинский округ': 350 };
type CheckoutFormData = { name: string; phone: string };

export function CheckoutPage() {
  useLocalRefresh();
  const navigate = useNavigate();
  const form = useForm<CheckoutFormData>({ defaultValues: { name: 'Иван П.', phone: '+7 900 000-00-00' } });
  const items = readCart().map(line => ({ line, product: productsNow().find(p => p.slug === line.slug) }))
    .filter((item): item is { line: CartLine; product: Product } => Boolean(item.product));
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.line.quantity, 0);
  const [code, setCode] = useState('');
  const [discountActive, setDiscountActive] = useState(false);
  const [mode, setMode] = useState<'delivery' | 'pickup'>('delivery');
  const [district, setDistrict] = useState('Центр');
  const [error, setError] = useState('');
  const discount = discountActive ? Math.round(subtotal * 0.1) : 0;
  const shipping = mode === 'pickup' || subtotal - discount >= 7000 ? 0 : districts[district];
  const total = subtotal - discount + shipping;

  function applyCode() {
    if (code.trim().toUpperCase() === 'DUB10') {
      setDiscountActive(true);
      toast({ title: 'Скидка 10% применена' });
    } else {
      setDiscountActive(false);
      toast({ title: 'Промокод не найден', description: 'Проверьте код и попробуйте ещё раз.', variant: 'destructive' });
    }
  }

  function saveOrder(values: CheckoutFormData) {
    setError('');
    const validPhone = /^(?:\+7|8)\s?\(?[489]\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/.test(values.phone);
    if (!items.length) {
      setError('Корзина пуста. Добавьте изделие перед оформлением.');
      toast({ title: 'Корзина пуста', variant: 'destructive' });
      return;
    }
    if (values.name.trim().length < 2 || !validPhone) {
      setError('Укажите имя и корректный российский номер телефона.');
      toast({ title: 'Проверьте контактные данные', variant: 'destructive' });
      return;
    }
    const orders = readLocal<Order[]>(STORAGE.orders, []);
    const number = `SLB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
    const order: Order = {
      number,
      items: items.map(({ product, line }) => ({ name: product.name, slug: product.slug, maker: product.maker, price: product.price, quantity: line.quantity, subtotal: product.price * line.quantity })),
      subtotal, discount, shipping, total, customerName: values.name.trim(), phone: values.phone.trim(),
      deliveryMode: mode === 'pickup' ? 'Самовывоз из мастерской' : 'Доставка по Омску',
      district: mode === 'pickup' ? '' : district, status: 'Новый', timestamp: new Date().toISOString(),
    };
    if (!writeLocal(STORAGE.orders, [...orders, order])) {
      setError('Не удалось сохранить заказ в браузере. Проверьте доступ к localStorage и попробуйте снова.');
      toast({ title: 'Не удалось сохранить заказ', variant: 'destructive' });
      return;
    }
    if (!writeLocal(STORAGE.cart, []) || !writeLocal('sloboda-last-order', order)) {
      setError('Заказ записан, но не удалось очистить корзину или подготовить подтверждение. Проверьте localStorage.');
      toast({ title: 'Не удалось завершить сохранение', variant: 'destructive' });
      return;
    }
    toast({ title: 'Заказ сохранён', description: `Номер ${number}` });
    navigate('/checkout/success', { state: { order } });
  }

  return (
    <main className={pageFrame}>
      <LocalPageHeading title="Оформление заказа — Столярная слобода" description="Контактные данные, доставка по Омску и локальное оформление заказа без онлайн-оплаты." />
      <h1 className="serif text-4xl sm:text-6xl mt-3">Оформление заказа</h1>
      <p className="text-sm text-muted-foreground mt-3">Без оплаты на сайте. Заказ сохраняется только в localStorage этого браузера.</p>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(saveOrder, () => { setError('Укажите имя и телефон.'); toast({ title: 'Проверьте контактные данные', variant: 'destructive' }); })} className="grid lg:grid-cols-[1fr_360px] gap-9 mt-9">
          <section className="space-y-8">
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="text-sm">Имя<input {...form.register('name', { required: true, minLength: 2 })} minLength={2} required className="w-full border border-border bg-background px-3 py-3 text-sm mt-2" autoComplete="name" data-testid="input-checkout-name" /></label>
              <label className="text-sm">Телефон<input {...form.register('phone', { required: true })} required className="w-full border border-border bg-background px-3 py-3 text-sm mt-2" autoComplete="tel" placeholder="+7 900 123-45-67" data-testid="input-checkout-phone" /></label>
            </div>
            <fieldset>
              <legend className="serif text-2xl mb-4">Как получить заказ</legend>
              <div className="space-y-3">
                <label className="flex gap-3 border border-border p-4 text-sm"><input type="radio" name="delivery" checked={mode === 'delivery'} onChange={() => setMode('delivery')} data-testid="radio-delivery" />Доставка по Омску</label>
                {mode === 'delivery' && <label className="block text-sm">Район<select value={district} onChange={event => setDistrict(event.target.value)} className="w-full border border-border bg-background px-3 py-3 text-sm mt-2" data-testid="select-district">{Object.entries(districts).map(([nameValue, price]) => <option key={nameValue} value={nameValue}>{nameValue} — {money(price)}</option>)}</select></label>}
                <label className="flex gap-3 border border-border p-4 text-sm"><input type="radio" name="delivery" checked={mode === 'pickup'} onChange={() => setMode('pickup')} data-testid="radio-pickup" />Самовывоз из мастерской · бесплатно</label>
              </div>
            </fieldset>
            <div>
              <label className="text-sm">Промокод<input value={code} onChange={event => setCode(event.target.value)} placeholder="Введите DUB10" className="w-full border border-border bg-background px-3 py-3 text-sm mt-2" data-testid="input-promo-code" /></label>
              <button type="button" onClick={applyCode} className="mt-3 text-sm underline" data-testid="button-apply-promo">Применить код</button>
              {discountActive && <p className="text-sm text-primary mt-2" role="status" data-testid="status-discount">Скидка 10% применена</p>}
            </div>
            {error && <p className="text-sm text-destructive" role="alert" data-testid="text-checkout-error">{error}</p>}
          </section>
          <aside className="bg-secondary/60 p-6 h-fit">
            <h2 className="serif text-2xl">Ваш заказ</h2>
            <div className="space-y-3 mt-5">{items.map(({ line, product }) => <div key={line.slug} className="flex justify-between gap-3 text-sm"><span>{product.name} × {line.quantity}</span><span>{money(product.price * line.quantity)}</span></div>)}</div>
            <div className="border-t border-border mt-5 pt-4 space-y-3 text-sm">
              <div className="flex justify-between"><span>Изделия</span><span>{money(subtotal)}</span></div>
              {discount > 0 && <div className="flex justify-between text-primary"><span>Скидка DUB10</span><span>−{money(discount)}</span></div>}
              <div className="flex justify-between"><span>Доставка</span><span>{shipping === 0 ? 'Бесплатно' : money(shipping)}</span></div>
              <strong className="flex justify-between border-t border-border pt-4 text-base"><span>К оплате</span><span data-testid="text-checkout-total">{money(total)}</span></strong>
            </div>
            {subtotal - discount >= 7000 && mode === 'delivery' && <p className="text-xs text-primary mt-3">Доставка бесплатна от 7 000 ₽ после скидки.</p>}
            <button className={`${buttonStyle} w-full mt-6`} disabled={!items.length} data-testid="button-submit-order">Сохранить заказ</button>
          </aside>
        </form>
      </Form>
    </main>
  );
}

export function OrderSuccessPage() {
  const order = readLocal<Order | null>('sloboda-last-order', null);
  const chosen = (window.history.state?.usr as { order?: Order } | undefined)?.order || order;
  return (
    <main className={`${pageFrame} text-center min-h-[55vh]`}>
      <LocalPageHeading title="Заказ сохранён — Столярная слобода" description="Номер локально сохранённого заказа и его состав." />
      <div className="mx-auto mt-10 w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center"><Check /></div>
      <h1 className="serif text-4xl sm:text-6xl mt-6">Заказ записан</h1>
      <p className="mt-4 text-sm text-muted-foreground">Это локальная демонстрация: заказ не передан мастерской, онлайн-оплаты нет.</p>
      <p className="serif text-3xl mt-7" data-testid="text-order-number">{chosen?.number || 'Номер заказа недоступен'}</p>
      <Link to="/account" className={`${buttonStyle} mt-8`} data-testid="link-success-account">Мои заказы</Link>
    </main>
  );
}
