import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Moon, Sun, ShoppingBag, Heart, ArrowUpRight } from 'lucide-react';
import { useTheme } from '@/context/theme-context';
import { siteSettings } from '@/data/site-settings';

const navItems = [
  { href: '/catalog', label: 'Каталог' },
  { href: '/masters', label: 'Мастера' },
  { href: '/custom-order', label: 'На заказ' },
  { href: '/blog', label: 'Журнал' },
  { href: '/reviews', label: 'Отзывы' },
  { href: '/contacts', label: 'Контакты' },
];

export function SiteShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const close = () => setMenuOpen(false);
  return <div className="min-h-[100dvh] flex flex-col bg-background text-foreground transition-colors duration-300">
    <div className="bg-[#4b3125] text-[#f5ead5] text-[11px] sm:text-xs tracking-[.12em] uppercase text-center py-2.5 px-4">
      Мастера Омска и области <span className="mx-2 opacity-40">/</span> Вещи ручной работы
    </div>
    <header className="z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto max-w-[1400px] px-5 lg:px-10 h-[76px] flex items-center justify-between gap-5">
        <button className="md:hidden p-2 -ml-2" aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'} onClick={() => setMenuOpen(!menuOpen)} data-testid="button-mobile-menu">{menuOpen ? <X size={21} /> : <Menu size={21} />}</button>
        <Link to="/" className="flex items-center gap-3 min-w-0" onClick={close} data-testid="link-home">
          <span className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
            <span className="serif text-2xl leading-none">С</span>
          </span>
          <span className="leading-tight">
            <span className="serif block text-[17px] sm:text-[19px] font-semibold tracking-[-.03em]">Столярная слобода</span>
            <span className="block text-[9px] uppercase tracking-[.2em] text-muted-foreground mt-1">Омские мастерские</span>
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-7 lg:gap-9" aria-label="Главная навигация">
          {navItems.map((item) => <Link key={item.href} to={item.href} className={`text-[13px] transition-colors hover:text-primary ${pathname === item.href ? 'text-primary' : 'text-foreground/80'}`} data-testid={`link-nav-${item.label}`}>{item.label}</Link>)}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <Link to="/favorites" className="relative p-2 hover:text-primary transition-colors" aria-label="Избранное" data-testid="link-favorites"><Heart size={19} strokeWidth={1.6} /></Link>
          <Link to="/cart" className="relative p-2 hover:text-primary transition-colors" aria-label="Корзина" data-testid="link-cart"><ShoppingBag size={19} strokeWidth={1.6} /></Link>
          <Link to="/account" className="hidden sm:inline-flex p-2 text-xs hover:text-primary" aria-label="Личный кабинет" data-testid="link-account">Кабинет</Link>
          <button className="p-2 hover:text-primary transition-colors" onClick={toggleTheme} aria-label={isDark ? 'Включить дневную тему' : 'Включить вечернюю тему'} data-testid="button-toggle-theme">{isDark ? <Sun size={18} /> : <Moon size={18} />}</button>
          <Link to="/custom-order" className="hidden lg:inline-flex items-center gap-2 ml-3 bg-primary text-primary-foreground px-5 py-3 rounded-full text-xs tracking-wide hover:opacity-90 transition-opacity" data-testid="link-custom-order">Сделать на заказ <ArrowUpRight size={14} /></Link>
        </div>
      </div>
      {menuOpen && <nav className="md:hidden border-t border-border px-6 py-4 bg-background flex flex-col gap-1" aria-label="Мобильная навигация">{navItems.map((item) => <Link key={item.href} to={item.href} onClick={close} className="py-3 border-b border-border/60 text-sm" data-testid={`link-mobile-${item.label}`}>{item.label}</Link>)}</nav>}
    </header>
    <div className="flex-1">{children}</div>
    <footer className="bg-[#34251d] text-[#f5ead5]">
      <div className="mx-auto max-w-[1400px] px-5 lg:px-10 pt-14 pb-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr] gap-10 lg:gap-14 pb-12">
          <div>
            <Link to="/" className="serif text-2xl font-semibold" data-testid="link-footer-home">Столярная слобода</Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#e2d2bc]/75">Место, где вещи из дерева находят своих людей. Сделано мастерами Омска и Омской области.</p>
          </div>
          <div><h3 className="text-[10px] uppercase tracking-[.2em] text-[#c29a6b] mb-4">Смотреть</h3><div className="flex flex-col gap-3 text-sm text-[#e2d2bc]/80">{navItems.slice(0,4).map((i) => <Link key={i.href} to={i.href} className="hover:text-white transition-colors" data-testid={`link-footer-${i.label}`}>{i.label}</Link>)}</div></div>
          <div><h3 className="text-[10px] uppercase tracking-[.2em] text-[#c29a6b] mb-4">На связи</h3><div className="flex flex-col gap-3 text-sm text-[#e2d2bc]/80"><span>{siteSettings.address}</span>{siteSettings.phone && <a href={`tel:${siteSettings.phone.replace(/[^\d+]/g, '')}`}>{siteSettings.phone}</a>}{siteSettings.email && <a href={`mailto:${siteSettings.email}`}>{siteSettings.email}</a>}{siteSettings.hours && <span>{siteSettings.hours}</span>}{siteSettings.socialLinks.map((link) => <a key={link.label} href={link.url} target="_blank" rel="noreferrer">{link.label}</a>)}</div></div>
          <div><h3 className="text-[10px] uppercase tracking-[.2em] text-[#c29a6b] mb-4">Приходите в гости</h3><p className="text-sm leading-6 text-[#e2d2bc]/80">{siteSettings.contactNote}</p><Link to="/contacts" className="inline-flex mt-4 text-sm border-b border-[#c29a6b]/60 pb-1 hover:text-[#e5bd89]" data-testid="link-footer-contacts">Контакты <ArrowUpRight size={13} className="ml-2" /></Link></div>
        </div>
        <div className="border-t border-white/15 pt-5 flex flex-col sm:flex-row justify-between gap-2 text-[11px] text-[#e2d2bc]/55"><span>© {new Date().getFullYear()} Столярная слобода</span><span>С любовью к дереву и людям</span></div>
      </div>
    </footer>
  </div>;
}
