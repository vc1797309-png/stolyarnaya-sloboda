import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Form } from '@/components/ui/form';
import { PageMeta } from '@/components/page-meta';
import { money } from '@/data/market-data';
import { readLocal, writeLocal, STORAGE, type CustomRequest, type Order } from '@/data/local-store';
import { toast } from '@/hooks/use-toast';
import { buttonStyle, inputStyle, pageFrame, productsNow, useLocalRefresh } from './local-page-shared';
import { russianCount } from '@/lib/russian-count';

type Profile = { name: string; phone: string };
type AccountValues = { name: string; phone: string };
const normalizePhone = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('8')) return `7${digits.slice(1)}`;
  if (digits.length === 10) return `7${digits}`;
  return digits;
};
const requestStatus: Record<string, string> = { new: 'Новая', 'in progress': 'В работе', ready: 'Готово' };

export default function AccountPage() {
  useLocalRefresh();
  const [user, setUser] = useState<Profile | null>(() => readLocal(STORAGE.user, null));
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const form = useForm<AccountValues>({ defaultValues: { name: '', phone: '' } });
  const orders = user ? readLocal<Order[]>(STORAGE.orders, []).filter(order => normalizePhone(order.phone) === normalizePhone(user.phone)) : [];
  const requests = user ? readLocal<CustomRequest[]>(STORAGE.requests, []).filter(request => normalizePhone(request.form.phone || '') === normalizePhone(user.phone)) : [];
  const favoriteSlugs = readLocal<string[]>(STORAGE.favorites, []);
  const favorites = productsNow().filter(product => favoriteSlugs.includes(product.slug));

  function signIn(values: AccountValues) {
    if (values.name.trim().length < 2 || !normalizePhone(values.phone)) {
      setError('Укажите имя и телефон.');
      toast({ title: 'Проверьте данные', variant: 'destructive' });
      return;
    }
    const profile = { name: values.name.trim(), phone: values.phone.trim() };
    if (writeLocal(STORAGE.user, profile)) {
      setUser(profile);
      setError('');
      toast({ title: 'Вы вошли в демо-кабинет' });
    } else {
      setError('Не удалось сохранить профиль в браузере.');
      toast({ title: 'Не удалось сохранить профиль', variant: 'destructive' });
    }
  }

  function updateProfile(values: AccountValues) {
    if (values.name.trim().length < 2 || !normalizePhone(values.phone)) {
      setError('Укажите корректные имя и телефон.');
      toast({ title: 'Проверьте данные профиля', variant: 'destructive' });
      return;
    }
    const next = { name: values.name.trim(), phone: values.phone.trim() };
    if (writeLocal(STORAGE.user, next)) {
      setUser(next);
      setEditing(false);
      setError('');
      toast({ title: 'Профиль обновлён локально' });
    } else {
      setError('Не удалось сохранить изменения.');
      toast({ title: 'Не удалось сохранить профиль', variant: 'destructive' });
    }
  }

  function beginEdit() {
    if (!user) return;
    form.setValue('name', user.name);
    form.setValue('phone', user.phone);
    setEditing(true);
  }

  function logout() {
    if (writeLocal(STORAGE.user, null)) {
      setUser(null);
      form.reset({ name: '', phone: '' });
      toast({ title: 'Вы вышли из кабинета' });
    } else toast({ title: 'Не удалось завершить выход', variant: 'destructive' });
  }

  if (!user) return (
    <main className={`${pageFrame} max-w-3xl`}>
      <PageMeta title="Личный кабинет — Столярная слобода" description="Вход по имени и номеру телефона в локальный демонстрационный кабинет." />
      <p className="text-[10px] uppercase tracking-[.2em] text-primary">Столярная слобода · Омск</p>
      <h1 className="serif text-4xl sm:text-6xl mt-3">Личный кабинет</h1>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(signIn, () => { setError('Укажите имя и телефон.'); toast({ title: 'Проверьте данные', variant: 'destructive' }); })} className="mt-8 max-w-md space-y-4 border border-border p-6">
          <label className="block text-sm">Имя<input {...form.register('name', { required: true, minLength: 2 })} minLength={2} required className={`${inputStyle} mt-2`} autoComplete="name" data-testid="input-account-name" /></label>
          <label className="block text-sm">Телефон<input {...form.register('phone', { required: true })} required className={`${inputStyle} mt-2`} autoComplete="tel" data-testid="input-account-phone" /></label>
          {error && <p className="text-sm text-destructive" role="alert" data-testid="text-account-error">{error}</p>}
          <button className={buttonStyle} data-testid="button-account-login">Войти</button>
          <p className="text-xs text-muted-foreground">Демо-вход: без проверки сети, данные остаются на устройстве.</p>
        </form>
      </Form>
    </main>
  );

  return (
    <main className={pageFrame}>
      <PageMeta title="Мой кабинет — Столярная слобода" description="Локальные заказы, запросы мастерской, избранное и профиль." />
      <p className="text-[10px] uppercase tracking-[.2em] text-primary">Столярная слобода · Омск</p>
      <div className="flex flex-wrap justify-between gap-4 items-end">
        <div><h1 className="serif text-4xl sm:text-6xl mt-3">Здравствуйте, {user.name}</h1><p className="text-sm text-muted-foreground mt-2">{user.phone}</p></div>
        <button className="border border-border px-5 py-3 text-sm" onClick={logout} data-testid="button-account-logout">Выйти</button>
      </div>
      <div className="grid lg:grid-cols-2 gap-10 mt-10">
        <section>
          <h2 className="serif text-3xl">Заказы <span className="text-base text-muted-foreground">({russianCount(orders.length, ['заказ', 'заказа', 'заказов'])})</span></h2>
          {orders.length ? orders.map(order => (
            <article key={order.number} className="border-t border-border py-4 mt-3" data-testid={`account-order-${order.number}`}>
              <div className="flex justify-between gap-3"><strong>{order.number}</strong><span className="text-xs">{order.status}</span></div>
              <p className="text-sm text-muted-foreground mt-2">{order.items.map(item => `${item.name} × ${item.quantity}`).join(', ')}</p>
              <p className="text-sm mt-2">{money(order.total)} · {new Date(order.timestamp).toLocaleDateString('ru-RU')}</p>
            </article>
          )) : <p className="text-sm text-muted-foreground mt-4">Заказов для этого телефона пока нет.</p>}
        </section>
        <section>
          <h2 className="serif text-3xl">Запросы мастерской <span className="text-base text-muted-foreground">({russianCount(requests.length, ['заявка', 'заявки', 'заявок'])})</span></h2>
          {requests.length ? requests.map(request => (
            <article key={request.ref} className="border-t border-border py-4 mt-3" data-testid={`account-request-${request.ref}`}>
              <div className="flex justify-between"><strong>{request.ref}</strong><span className="text-xs">{requestStatus[request.status || 'new'] || 'Новая'}</span></div>
              <p className="text-sm text-muted-foreground mt-2">{request.form.type} · {request.form.wood} · ориентир {money(request.estimate)}</p>
            </article>
          )) : <p className="text-sm text-muted-foreground mt-4">Заявок для этого телефона пока нет.</p>}
        </section>
      </div>
      <section className="mt-10 border-t border-border pt-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="serif text-3xl">Избранное <span className="text-base text-muted-foreground">({russianCount(favorites.length, ['изделие', 'изделия', 'изделий'])})</span></h2>
            <p className="text-sm text-muted-foreground mt-2">
              {favorites.length ? favorites.slice(0, 3).map(product => product.name).join(' · ') : 'Сохранённые изделия появятся здесь.'}
            </p>
          </div>
          <Link to="/favorites" className="text-sm underline" data-testid="link-account-favorites">Открыть избранное</Link>
        </div>
      </section>
      <section className="mt-10 border-t border-border pt-7">
        <div className="flex items-center justify-between gap-4"><h2 className="serif text-3xl">Профиль</h2>
          {!editing && <button onClick={beginEdit} className="text-sm underline" data-testid="button-edit-profile">Изменить данные</button>}
        </div>
        {editing ? (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(updateProfile, () => { setError('Укажите корректные имя и телефон.'); toast({ title: 'Проверьте данные профиля', variant: 'destructive' }); })} className="grid sm:grid-cols-[1fr_1fr_auto] gap-3 mt-4 items-end">
              <label className="text-sm">Имя<input {...form.register('name', { required: true, minLength: 2 })} minLength={2} required className={`${inputStyle} mt-2`} data-testid="input-profile-name" /></label>
              <label className="text-sm">Телефон<input {...form.register('phone', { required: true })} required className={`${inputStyle} mt-2`} data-testid="input-profile-phone" /></label>
              <div className="flex gap-2"><button className={buttonStyle} data-testid="button-save-profile">Сохранить</button><button type="button" onClick={() => setEditing(false)} className="border border-border px-4 py-3 text-sm" data-testid="button-cancel-profile">Отмена</button></div>
            </form>
            {error && <p className="text-sm text-destructive mt-3" role="alert" data-testid="text-profile-error">{error}</p>}
          </Form>
        ) : <p className="mt-2 text-sm text-muted-foreground">Имя: {user.name} · Телефон: {user.phone}</p>}
      </section>
    </main>
  );
}
