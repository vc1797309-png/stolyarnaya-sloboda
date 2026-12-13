import { lazy, Suspense, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { SiteShell } from '@/components/site-shell';
import { ThemeProvider } from '@/context/theme-context';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';

const HomePage = lazy(() => import('@/pages/home-page'));
const NotFoundPage = lazy(() => import('@/pages/not-found'));
const CatalogPage = lazy(() => import('@/pages/catalog-page'));
const ProductPage = lazy(() => import('@/pages/product-page'));
const MastersPage = lazy(() => import('@/pages/masters-page'));
const CustomOrderPage = lazy(() => import('@/pages/custom-order-page'));
const CartPage = lazy(() => import('@/pages/cart-pages').then(m => ({ default: m.CartPage })));
const CheckoutPage = lazy(() => import('@/pages/cart-pages').then(m => ({ default: m.CheckoutPage })));
const OrderSuccessPage = lazy(() => import('@/pages/cart-pages').then(m => ({ default: m.OrderSuccessPage })));
const FavoritesPage = lazy(() => import('@/pages/favorites-page-local'));
const ComparePage = lazy(() => import('@/pages/compare-page'));
const BlogPage = lazy(() => import('@/pages/blog-pages').then(m => ({ default: m.BlogPage })));
const ArticlePage = lazy(() => import('@/pages/blog-pages').then(m => ({ default: m.ArticlePage })));
const ReviewsPage = lazy(() => import('@/pages/reviews-page'));
const AccountPage = lazy(() => import('@/pages/account-page'));
const AdminPage = lazy(() => import('@/pages/admin-page'));
const PlaceholderPage = lazy(() => import('@/pages/placeholder-page'));
const queryClient = new QueryClient();

function LoadingPage() {
  return <main className="mx-auto max-w-7xl px-5 py-16"><div className="skeleton h-10 w-1/3 rounded mb-5" /><div className="skeleton h-5 w-2/3 rounded mb-3" /><div className="skeleton h-72 rounded-2xl mt-10" /></main>;
}

function Router() {
  return <SiteShell><Suspense fallback={<LoadingPage />}>
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/catalog" element={<CatalogPage />} />
      <Route path="/category/:slug" element={<CatalogPage />} />
      <Route path="/product/:slug" element={<ProductPage />} />
      <Route path="/masters" element={<MastersPage />} />
      <Route path="/masters/:slug" element={<MastersPage />} />
      <Route path="/custom-order" element={<CustomOrderPage />} />
      <Route path="/favorites" element={<FavoritesPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/checkout/success" element={<OrderSuccessPage />} />
      <Route path="/compare" element={<ComparePage />} />
      <Route path="/blog" element={<BlogPage />} />
      <Route path="/blog/:slug" element={<ArticlePage />} />
      <Route path="/reviews" element={<ReviewsPage />} />
      <Route path="/contacts" element={<PlaceholderPage />} />
      <Route path="/account" element={<AccountPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </Suspense></SiteShell>;
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return <ErrorBoundary resetKey={pathname}>{children}</ErrorBoundary>;
}

function App() {
  return <QueryClientProvider client={queryClient}><TooltipProvider><ThemeProvider>
    <BrowserRouter basename={import.meta.env.BASE_URL === '/' ? '/' : import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <RoutedErrorBoundary><Router /></RoutedErrorBoundary>
    </BrowserRouter>
    <Toaster />
  </ThemeProvider></TooltipProvider></QueryClientProvider>;
}

export default App;
