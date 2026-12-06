'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Layers,
  ShoppingBag,
  Truck,
  Store,
  Menu,
  X,
  LogOut,
  ChevronLeft,
  RefreshCw,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (isLoginPage) {
      setIsCheckingAuth(false);
      setIsAuthorized(true);
      return;
    }

    let isMounted = true;

    async function verifyAuth() {
      try {
        if (isSupabaseConfigured && supabase) {
          // في وضع الإنتاج مع Supabase نعتمد حصرياً على جلسة المصادقة الحقيقية
          const { data } = await supabase.auth.getSession();
          if (!isMounted) return;
          if (data.session) {
            setIsAuthorized(true);
          } else {
            setIsAuthorized(false);
            router.replace('/admin/login');
          }
          return;
        }

        // وضع المعاينة المحلية (قبل ربط Supabase)
        const localAuth =
          typeof window !== 'undefined' &&
          localStorage.getItem('admin_authenticated') === 'true';

        if (localAuth) {
          setIsAuthorized(true);
        } else {
          setIsAuthorized(false);
          router.replace('/admin/login');
        }
      } catch (err) {
        console.error('Auth verification failed', err);
        if (isMounted) {
          setIsAuthorized(false);
          router.replace('/admin/login');
        }
      } finally {
        if (isMounted) setIsCheckingAuth(false);
      }
    }

    verifyAuth();

    // مراقبة انتهاء الجلسة أو تسجيل الخروج في Supabase
    let subscription: { unsubscribe: () => void } | null = null;
    if (isSupabaseConfigured && supabase) {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!session) {
          setIsAuthorized(false);
          router.replace('/admin/login');
        }
      });
      subscription = data.subscription;
    }

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, [isLoginPage, pathname, router]);

  const handleLogout = async () => {
    try {
      if (isSupabaseConfigured && supabase) {
        await supabase.auth.signOut();
      }
    } catch (e) {
      console.error('Supabase sign out error', e);
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('admin_authenticated');
      }
      router.push('/admin/login');
    }
  };

  // إذا كنا في صفحة تسجيل الدخول، نعرض الصفحة بدون الشريط الجانبي
  if (isLoginPage) {
    return <>{children}</>;
  }

  if (isCheckingAuth || !isAuthorized) {
    return (
      <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-center space-y-3">
        <RefreshCw className="w-8 h-8 text-brand-gold animate-spin" />
        <p className="text-xs font-bold text-stone-600">جاري التحقق من صلاحيات المدير...</p>
      </div>
    );
  }

  const navItems = [
    {
      label: 'لوحة الإحصائيات',
      href: '/admin',
      icon: LayoutDashboard,
      exact: true,
    },
    {
      label: 'إدارة المنتجات',
      href: '/admin/products',
      icon: Package,
    },
    {
      label: 'إدارة التصنيفات',
      href: '/admin/categories',
      icon: Layers,
    },
    {
      label: 'إدارة الطلبات',
      href: '/admin/orders',
      icon: ShoppingBag,
    },
    {
      label: 'أسعار التوصيل (58 ولاية)',
      href: '/admin/shipping',
      icon: Truck,
    },
  ];

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col md:flex-row text-stone-800">
      
      {/* Mobile Top Header for Admin */}
      <div className="md:hidden bg-stone-900 text-white p-3.5 sm:p-4 flex items-center justify-between gap-2 border-b border-stone-800 sticky top-0 z-30">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-8 h-8 min-w-[32px] min-h-[32px] max-w-[32px] max-h-[32px] rounded-full overflow-hidden border border-brand-gold/60 shrink-0 flex items-center justify-center bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.jpg"
              alt="Logo"
              width={32}
              height={32}
              className="w-full h-full object-cover rounded-full"
              style={{ width: '32px', height: '32px', objectFit: 'cover' }}
            />
          </div>
          <span className="font-bold text-sm truncate">لوحة تحكم Éclat de Boîte</span>
        </div>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 rounded-lg bg-stone-800 text-stone-300 hover:text-white shrink-0"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Admin Sidebar */}
      <aside
        className={`fixed md:sticky top-0 right-0 h-screen w-64 bg-stone-900 text-stone-300 z-40 flex flex-col justify-between border-l border-stone-800 transition-transform duration-300 ${
          isSidebarOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Brand header */}
          <div className="p-5 border-b border-stone-800/80 flex items-center justify-between">
            <Link href="/admin" className="flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 min-w-[40px] min-h-[40px] max-w-[40px] max-h-[40px] rounded-full overflow-hidden border-2 border-brand-gold/60 shrink-0 bg-black flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo.jpg"
                  alt="Logo"
                  width={40}
                  height={40}
                  className="w-full h-full object-cover rounded-full"
                  style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                />
              </div>
              <div>
                <span className="font-extrabold text-sm text-white block">Éclat de Boîte</span>
                <span className="text-[10px] text-brand-gold font-medium">لوحة التحكم المركزية</span>
              </div>
            </Link>
          </div>

          {/* Nav links */}
          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-brand-gold text-white shadow-md'
                      : 'text-stone-400 hover:bg-stone-800/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronLeft className="w-3.5 h-3.5" />}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-stone-800/80 space-y-2">
          <Link
            href="/"
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-stone-800/60 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-bold transition-colors"
          >
            <Store className="w-4 h-4 text-brand-gold" />
            <span>معاينة واجهة المتجر</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-300 hover:text-white text-xs font-bold transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
          <div className="text-[10px] text-stone-500 text-center pt-2">
            نسخة المتجر v1.0 • Supabase + Next.js
          </div>
        </div>
      </aside>

      {/* Backdrop for mobile */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
        />
      )}

      {/* Main Admin Content Container */}
      <main className="flex-1 w-full min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl overflow-x-hidden">
        {children}
      </main>

    </div>
  );
}
