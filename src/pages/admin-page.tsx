import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { Form } from '@/components/ui/form';
import { PageMeta } from '@/components/page-meta';
import { categories } from '@/data/home-data';
import { makers, money, woodChoices, type Product } from '@/data/market-data';
import { createLocalBackup, restoreLocalBackup } from '@/data/local-backup';
import { readLocal, saveProductEdit, writeLocal, STORAGE, type CustomRequest, type Order } from '@/data/local-store';
import { toast } from '@/hooks/use-toast';
import { prepareProductPhoto } from '@/lib/product-photo';
import { russianCount } from '@/lib/russian-count';
import { buttonStyle, inputStyle, pageFrame, productsNow, useLocalRefresh } from './local-page-shared';

type AdminLogin = { password: string };
type ProductEdit = { price: string; availability: Product['availability'] };
type NewProduct = { name: string; price: string; category: string; wood: string };
const transliteration: Record<string, string> = {
  а:'a', б:'b', в:'v', г:'g', д:'d', е:'e', ё:'yo', ж:'zh', з:'z', и:'i', й:'y', к:'k', л:'l', м:'m', н:'n', о:'o', п:'p', р:'r', с:'s', т:'t', у:'u', ф:'f', х:'h', ц:'ts', ч:'ch', ш:'sh', щ:'sch', ъ:'', ы:'y', ь:'', э:'e', ю:'yu', я:'ya',
};
function slugify(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[а-яё]/g, character => transliteration[character] ?? '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
function uniqueSlug(name: string) {
  const existing = new Set(productsNow().map(product => product.slug));
  const base = slugify(name) || 'novoe-izdelie';
  let result = base;
  let suffix = 2;
  while (existing.has(result)) result = `${base}-${suffix++}`;
  return result;
}
function isRecent(timestamp: string) {
  const age = Date.now() - new Date(timestamp).getTime();
  return age >= 0 && age <= 7 * 24 * 60 * 60 * 1000;
}
const demoPhone = '+7 900 000-00-00';

export default function AdminPage() {
  useLocalRefresh();
  const [logged, setLogged] = useState(() => readLocal(STORAGE.admin, false));
  const [selectedSlug, setSelectedSlug] = useState('');
  const [error, setError] = useState('');
  const [productPhoto, setProductPhoto] = useState('');
  const [photoError, setPhotoError] = useState('');
  const loginForm = useForm<AdminLogin>({ defaultValues: { password: '' } });
  const editForm = useForm<ProductEdit>({ defaultValues: { price: '', availability: 'В наличии' } });
  const addForm = useForm<NewProduct>({ defaultValues: { name: '', price: '', category: categories[0]?.slug || 'mebel', wood: 'дуб' } });
  const allOrders = readLocal<Order[]>(STORAGE.orders, []);
  const weeklyOrders = allOrders.filter(order => isRecent(order.timestamp));
  const requests = readLocal<CustomRequest[]>(STORAGE.requests, []);
  const allProducts = productsNow();
  const weeklyRevenue = weeklyOrders.reduce((total, order) => total + order.total, 0);
  const weeklyTopItems = Object.entries(weeklyOrders.flatMap(order => order.items)
    .reduce((totals, item) => ({ ...totals, [item.name]: (totals[item.name] || 0) + item.subtotal }), {} as Record<string, number>))
    .sort((left, right) => right[1] - left[1]).slice(0, 5);
  const emptyDashboard = allOrders.length === 0 && requests.length === 0;

  function login(values: AdminLogin) {
    if (values.password !== 'masterok') {
      setError('Неверный демонстрационный пароль.');
      toast({ title: 'Неверный пароль', variant: 'destructive' });
      return;
    }
    if (writeLocal(STORAGE.admin, true)) {
      setLogged(true);
      setError('');
      toast({ title: 'Демо-панель открыта' });
    } else {
      setError('Не удалось сохранить сеанс в браузере.');
      toast({ title: 'Не удалось открыть панель', variant: 'destructive' });
    }
  }

  function selectProduct(slug: string) {
    setSelectedSlug(slug);
    const product = allProducts.find(item => item.slug === slug);
    editForm.reset(product ? { price: String(product.price), availability: product.availability } : { price: '', availability: 'В наличии' });
  }

  function saveEdit(values: ProductEdit) {
    const amount = Number(values.price);
    if (!selectedSlug || !Number.isFinite(amount) || amount <= 0) {
      toast({ title: 'Выберите изделие и укажите положительную цену', variant: 'destructive' });
      return;
    }
    if (saveProductEdit(selectedSlug, { price: amount, availability: values.availability })) toast({ title: 'Изделие обновлено локально' });
    else toast({ title: 'Не удалось сохранить изменения', variant: 'destructive' });
  }

  function addProduct(values: NewProduct) {
    const name = values.name.trim();
    const price = Number(values.price);
    if (name.length < 2 || !Number.isFinite(price) || price <= 0) {
      toast({ title: 'Введите название и положительную цену', variant: 'destructive' });
      return;
    }
    const slug = uniqueSlug(name);
    const category = categories.find(item => item.slug === values.category);
    const maker = makers[0];
    const exemplar = allProducts[0];
    const product: Product = {
      id: `demo-${Date.now()}`, slug, name, category: values.category, wood: values.wood,
      dimensions: 'Уточняется', weight: 'Уточняется', finish: 'масло', makerSlug: maker.slug, maker: maker.name,
      price, rating: 0, reviews: 0, availability: 'Под заказ', description: `${category?.title || 'Изделие'} ручной работы из ${values.wood}.`,
      fullDescription: 'Новое изделие омской мастерской. Подробности и размеры можно уточнить перед заказом.',
      specs: [['Порода', values.wood], ['Статус', 'Под заказ']], purposes: [], badges: ['Под заказ'],
      images: productPhoto ? [productPhoto] : exemplar ? [exemplar.images[0]] : [], woodGuide: '', createdAt: new Date().toISOString(), popularity: 0,
    };
    const existing = readLocal<Product[]>('sloboda-added-products', []);
    if (writeLocal('sloboda-added-products', [...existing, product])) {
      addForm.reset({ name: '', price: '', category: values.category, wood: values.wood });
      setProductPhoto('');
      setPhotoError('');
      toast({ title: 'Изделие добавлено', description: 'Оно появилось в каталоге и доступно на своей странице.' });
    } else toast({ title: 'Не удалось сохранить изделие', variant: 'destructive' });
  }

  async function selectProductPhoto(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    setPhotoError('');
    try {
      setProductPhoto(await prepareProductPhoto(file));
      toast({ title: 'Фото подготовлено', description: 'Сжатое изображение будет сохранено вместе с изделием.' });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Не удалось обработать фотографию.';
      setPhotoError(message);
      toast({ title: 'Не удалось добавить фото', description: message, variant: 'destructive' });
    }
  }

  function exportBackup() {
    try {
      const file = new Blob([JSON.stringify(createLocalBackup(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = `stolyarnaya-sloboda-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast({ title: 'Резервная копия скачана' });
    } catch {
      toast({ title: 'Не удалось создать резервную копию', variant: 'destructive' });
    }
  }

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      toast({ title: 'Файл больше 4 МБ', description: 'Выберите резервную копию меньшего размера.', variant: 'destructive' });
      return;
    }
    try {
      const result = restoreLocalBackup(JSON.parse(await file.text()) as unknown);
      toast({
        title: 'Резервная копия восстановлена',
        description: `Добавлено заказов: ${result.addedOrders}, заявок: ${result.addedRequests}. Совпадающие записи не заменялись.`,
      });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Не удалось прочитать резервную копию.';
      toast({ title: 'Импорт не выполнен', description: message, variant: 'destructive' });
    }
  }

  function createDemoData() {
    const currentOrders = readLocal<Order[]>(STORAGE.orders, []);
    const currentRequests = readLocal<CustomRequest[]>(STORAGE.requests, []);
    if (currentOrders.length || currentRequests.length) {
      toast({ title: 'Демо-данные не добавлены', description: 'В хранилище уже есть заказы или заявки.' });
      return;
    }
    const examples = allProducts.slice(0, 2);
    if (examples.length < 2) {
      toast({ title: 'Недостаточно изделий для примера', variant: 'destructive' });
      return;
    }
    const suffix = Date.now().toString(36).toUpperCase();
    const createdAt = Date.now();
    const demoOrders: Order[] = examples.map((product, index) => {
      const shipping = index === 0 ? 250 : 0;
      return {
        number: `DEMO-${suffix}-${index + 1}`,
        items: [{ name: product.name, slug: product.slug, maker: product.maker, price: product.price, quantity: 1, subtotal: product.price }],
        subtotal: product.price,
        discount: 0,
        shipping,
        total: product.price + shipping,
        customerName: 'Иван П.',
        phone: demoPhone,
        deliveryMode: index === 0 ? 'Доставка по Омску' : 'Самовывоз из мастерской',
        district: index === 0 ? 'Центр' : '',
        status: index === 0 ? 'Новый' : 'Завершён',
        timestamp: new Date(createdAt - index * 24 * 60 * 60 * 1000).toISOString(),
      };
    });
    const demoRequests: CustomRequest[] = [
      { ref: `DEMO-REQ-${suffix}-1`, createdAt: new Date(createdAt).toISOString(), form: { name: 'Иван П.', phone: demoPhone, type: 'Разделочная доска', wood: 'ясень', finish: 'масло' }, estimate: 4600, status: 'new' },
      { ref: `DEMO-REQ-${suffix}-2`, createdAt: new Date(createdAt - 2 * 24 * 60 * 60 * 1000).toISOString(), form: { name: 'Иван П.', phone: demoPhone, type: 'Полка', wood: 'дуб', finish: 'воск' }, estimate: 7900, status: 'in progress' },
    ];
    if (!writeLocal(STORAGE.orders, demoOrders)) {
      toast({ title: 'Не удалось создать демо-заказы', variant: 'destructive' });
      return;
    }
    if (!writeLocal(STORAGE.requests, demoRequests)) {
      writeLocal(STORAGE.orders, currentOrders);
      toast({ title: 'Не удалось создать демо-заявки', description: 'Заказы откатили, данные не изменены.', variant: 'destructive' });
      return;
    }
    toast({ title: 'Демо-данные созданы', description: 'Добавлены 2 заказа и 2 заявки только в этом браузере.' });
  }

  function changeStatus(ref: string, status: CustomRequest['status']) {
    const next = requests.map(request => request.ref === ref ? { ...request, status } : request);
    if (writeLocal(STORAGE.requests, next)) toast({ title: 'Статус заявки изменён' });
    else toast({ title: 'Не удалось изменить статус', variant: 'destructive' });
  }

  function logout() {
    if (writeLocal(STORAGE.admin, false)) {
      setLogged(false);
      toast({ title: 'Вы вышли из панели' });
    } else toast({ title: 'Не удалось завершить выход', variant: 'destructive' });
  }

  if (!logged) return (
    <main className={`${pageFrame} max-w-3xl`}>
      <PageMeta title="Вход администратора — Столярная слобода" description="Демонстрационная панель управления каталогом и локальными заказами." />
      <p className="text-[10px] uppercase tracking-[.2em] text-primary">Столярная слобода · Омск</p>
      <h1 className="serif text-4xl sm:text-6xl mt-3">Мастерская</h1>
      <div className="border border-accent/60 bg-accent/10 p-4 mt-5 text-sm"><strong>Важно:</strong> это клиентская демонстрация, пароль не обеспечивает реальную безопасность и не защищает данные.</div>
      <Form {...loginForm}>
        <form onSubmit={loginForm.handleSubmit(login, () => toast({ title: 'Введите демо-пароль', variant: 'destructive' }))} className="max-w-md mt-6">
          <label className="text-sm">Демо-пароль<input type="password" {...loginForm.register('password', { required: true })} required className={`${inputStyle} mt-2`} data-testid="input-admin-password" /></label>
          {error && <p className="text-sm text-destructive mt-3" role="alert" data-testid="text-admin-error">{error}</p>}
          <button className={`${buttonStyle} mt-4`} data-testid="button-admin-login">Войти</button>
          <p className="text-xs text-muted-foreground mt-3">Пароль для демонстрации: masterok</p>
        </form>
      </Form>
    </main>
  );

  return (
    <main className={pageFrame}>
      <PageMeta title="Панель мастерской — Столярная слобода" description="Демо-панель локальных заказов, заявок, недельных продаж и каталога." />
      <p className="text-[10px] uppercase tracking-[.2em] text-primary">Столярная слобода · Омск</p>
      <div className="flex justify-between items-end gap-3"><h1 className="serif text-4xl sm:text-6xl mt-3">Панель мастерской</h1><button className="text-sm underline" onClick={logout} data-testid="button-admin-logout">Выйти</button></div>
      <p className="text-xs text-destructive mt-2">Демонстрационный режим: не является защищённой административной системой.</p>
      {emptyDashboard ? (
        <section className="mt-8 border border-primary/40 bg-primary/5 p-6 sm:p-8" data-testid="empty-admin-dashboard">
          <p className="text-[10px] uppercase tracking-[.2em] text-primary">Демо-режим</p>
          <h2 className="serif text-2xl sm:text-3xl mt-3">Здесь появятся заказы после первых покупок в демо-режиме</h2>
          <p className="text-sm leading-6 text-muted-foreground mt-3 max-w-2xl">Для просмотра статистики и статусов можно добавить четыре условные записи. Они останутся только в localStorage этого браузера.</p>
          <button type="button" className={`${buttonStyle} mt-5`} onClick={createDemoData} data-testid="button-create-demo-data">Создать демо-данные</button>
        </section>
      ) : (
      <div className="grid sm:grid-cols-3 gap-4 mt-8">
        {[
          ['Заказов за 7 дней', String(weeklyOrders.length)],
          ['Выручка за 7 дней', money(weeklyRevenue)],
          ['Заказов всего', String(allOrders.length)],
        ].map(([label, value]) => <div key={label} className="bg-secondary/60 p-5"><p className="text-xs text-muted-foreground">{label}</p><p className="serif text-2xl mt-2" data-testid={`metric-${label}`}>{value}</p></div>)}
      </div>
      )}
      <section className="mt-8 border border-border bg-secondary/30 p-5 sm:p-6">
        <h2 className="serif text-3xl">Резервная копия</h2>
        <p className="text-sm text-muted-foreground mt-2 max-w-3xl">Экспортируйте локальные заказы и заявки в JSON-файл или объедините их с копией. Импорт проверяет структуру; существующие номера заказов и заявок не перезаписываются. В экспортируемом файле телефоны показываются только последними четырьмя цифрами, поэтому полные номера из него восстановить нельзя.</p>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-4">
          <button type="button" className={buttonStyle} onClick={exportBackup} data-testid="button-backup-export">Скачать резервную копию</button>
          <label className={`${buttonStyle} cursor-pointer`}>
            Восстановить из JSON
            <input type="file" accept="application/json,.json" onChange={importBackup} className="sr-only" data-testid="input-backup-import" />
          </label>
        </div>
      </section>
      <div className="grid lg:grid-cols-2 gap-10 mt-10">
        <section>
          <h2 className="serif text-3xl">Все локальные заказы <span className="text-base text-muted-foreground">({russianCount(allOrders.length, ['заказ', 'заказа', 'заказов'])})</span></h2>
          {allOrders.length ? allOrders.map(order => <article key={order.number} className="border-t border-border py-4 mt-3" data-testid={`admin-order-${order.number}`}><div className="flex justify-between"><strong>{order.number}</strong><span>{money(order.total)}</span></div><p className="text-sm mt-2">{order.customerName} · {order.phone} · {order.status}</p></article>) : <p className="text-sm text-muted-foreground mt-4">Локальных заказов пока нет.</p>}
          <h2 className="serif text-2xl mt-8">Популярные изделия за неделю</h2>
          {weeklyTopItems.length ? weeklyTopItems.map(([name, amount]) => <p key={name} className="border-t border-border py-2 text-sm flex justify-between"><span>{name}</span><span>{money(amount)}</span></p>) : <p className="text-sm text-muted-foreground mt-3">Заказы за неделю появятся здесь.</p>}
        </section>
        <section>
          <h2 className="serif text-3xl">Заявки на заказ <span className="text-base text-muted-foreground">({russianCount(requests.length, ['заявка', 'заявки', 'заявок'])})</span></h2>
          {requests.length ? requests.map(request => <article key={request.ref} className="border-t border-border py-4 mt-3">
            <div className="flex justify-between gap-4"><strong>{request.ref}</strong><select aria-label={`Статус ${request.ref}`} value={request.status || 'new'} onChange={event => changeStatus(request.ref, event.target.value as CustomRequest['status'])} className="border border-border bg-background px-2 py-1 text-xs" data-testid={`select-request-status-${request.ref}`}><option value="new">Новая</option><option value="in progress">В работе</option><option value="ready">Готово</option></select></div>
            <p className="text-sm mt-2">{request.form.name} · {request.form.phone} · {request.form.type} · {money(request.estimate)}</p>
          </article>) : <p className="text-sm text-muted-foreground mt-4">Заявок пока нет.</p>}
        </section>
      </div>
      <section className="mt-12 border-t border-border pt-8">
        <h2 className="serif text-3xl">Цена и наличие</h2>
        <Form {...editForm}>
          <form onSubmit={editForm.handleSubmit(saveEdit, () => toast({ title: 'Укажите положительную цену', variant: 'destructive' }))}>
            <div className="grid sm:grid-cols-3 gap-3 mt-4">
              <select value={selectedSlug} onChange={event => selectProduct(event.target.value)} className={inputStyle} data-testid="select-admin-product"><option value="">Выберите товар</option>{allProducts.map(product => <option key={product.slug} value={product.slug}>{product.name}</option>)}</select>
              <input type="number" min="1" required {...editForm.register('price', { required: true, min: 1 })} className={inputStyle} aria-label="Цена" data-testid="input-admin-price" />
              <select {...editForm.register('availability')} className={inputStyle} data-testid="select-admin-availability"><option>В наличии</option><option>Под заказ</option><option>Единственный экземпляр</option></select>
            </div>
            <button className={`${buttonStyle} mt-4`} data-testid="button-save-product">Сохранить изменения</button>
          </form>
        </Form>
      </section>
      <section className="mt-10 border-t border-border pt-8">
        <h2 className="serif text-3xl">Добавить изделие <span className="text-base text-muted-foreground">({russianCount(allProducts.length, ['изделие', 'изделия', 'изделий'])} в каталоге)</span></h2>
        <Form {...addForm}>
          <form onSubmit={addForm.handleSubmit(addProduct, () => toast({ title: 'Заполните название и положительную цену', variant: 'destructive' }))}>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
              <input {...addForm.register('name', { required: true, minLength: 2 })} required minLength={2} className={inputStyle} placeholder="Название" data-testid="input-new-product-name" />
              <input type="number" min="1" step="1" required {...addForm.register('price', { required: true, min: 1 })} className={inputStyle} placeholder="Цена, ₽" aria-label="Цена нового изделия" data-testid="input-new-product-price" />
              <select {...addForm.register('category')} className={inputStyle} data-testid="select-new-product-category">{categories.map(category => <option value={category.slug} key={category.slug}>{category.title}</option>)}</select>
              <select {...addForm.register('wood')} className={inputStyle} data-testid="select-new-product-wood">{woodChoices.map(wood => <option value={wood.value} key={wood.value}>{wood.name}</option>)}</select>
            </div>
            <div className="mt-4 max-w-xl">
              <label className="text-sm font-medium" htmlFor="new-product-photo">Фото изделия (необязательно)</label>
              <input id="new-product-photo" type="file" accept="image/*" onChange={selectProductPhoto} className={`${inputStyle} mt-2`} data-testid="input-new-product-photo" />
              <p className="text-xs text-muted-foreground mt-2">Можно выбрать изображение до 8 МБ. Браузер уменьшит его до 1400 px и сожмёт для хранения на этом устройстве.</p>
              {photoError && <p className="text-sm text-destructive mt-2" role="alert" data-testid="text-new-product-photo-error">{photoError}</p>}
              {productPhoto && <img src={productPhoto} alt="Предпросмотр фото нового изделия" className="mt-3 h-40 w-40 rounded object-cover" data-testid="img-new-product-photo-preview" />}
            </div>
            <button className={`${buttonStyle} mt-4`} data-testid="button-add-product">Добавить изделие</button>
          </form>
        </Form>
      </section>
    </main>
  );
}
