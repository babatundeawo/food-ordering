import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { configured } from './services/firebase.js';
import { ToastProvider } from './context/ToastContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { StoreProvider } from './context/StoreContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import Header, { BottomNav } from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import { InstallPrompt, OfflineBanner, SetupNeeded, UpdateToast } from './components/Banners.jsx';
import { PageSkeleton } from './components/Skeleton.jsx';
import Home from './pages/Home.jsx';
import Menu from './pages/Menu.jsx';
import Cart from './pages/Cart.jsx';
import AuthPage from './pages/Auth.jsx';
import NotFound from './pages/NotFound.jsx';

const Checkout = lazy(() => import('./pages/Checkout.jsx'));
const Orders = lazy(() => import('./pages/Orders.jsx'));
const OrderTrack = lazy(() => import('./pages/OrderTrack.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
const Favorites = lazy(() => import('./pages/Favorites.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));

function Shell() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const guard = (el) => <RequireAuth>{el}</RequireAuth>;
  return (
    <>
      <Header />
      <OfflineBanner />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<PageSkeleton />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="/reset" element={<AuthPage mode="reset" />} />
            <Route path="/checkout" element={guard(<Checkout />)} />
            <Route path="/orders" element={guard(<Orders />)} />
            <Route path="/orders/:id" element={guard(<OrderTrack />)} />
            <Route path="/profile" element={guard(<Profile />)} />
            <Route path="/favorites" element={guard(<Favorites />)} />
            <Route path="/admin" element={guard(<Admin />)} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <BottomNav />
      <InstallPrompt />
      <UpdateToast />
    </>
  );
}

export default function App() {
  if (!configured) return <SetupNeeded />;
  return (
    <ToastProvider>
      <AuthProvider>
        <StoreProvider>
          <CartProvider>
            <Shell />
          </CartProvider>
        </StoreProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
