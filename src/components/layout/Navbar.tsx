'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Search, ShieldCheck, Menu, X, Sparkles } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';

export default function Navbar() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { openDrawer, getItemCount } = useCartStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const itemCount = mounted ? getItemCount() : 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      router.push('/');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 transition-all">
      {/* Top Bar - Notice */}
      <div className="bg-brand-emerald text-brand-gold-soft py-1.5 px-4 text-xs font-medium text-center flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
        <span>توصيل سريع متوفر لجميع الولايات الـ 58 | الدفع عند الاستلام مع ضمان الجودة</span>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">
          
          {/* Mobile menu trigger */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-stone-700 hover:bg-stone-100 transition-colors shrink-0"
            aria-label="القائمة"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>

          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2 sm:gap-3 group min-w-0 flex-1 md:flex-initial">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden bg-black border-2 border-brand-gold/60 shadow-md transition-transform group-hover:scale-105 shrink-0 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo.jpg"
                alt="Éclat de Boîte Logo"
                width={48}
                height={48}
                className="w-full h-full object-cover rounded-full"
                loading="eager"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-base sm:text-xl text-stone-900 tracking-tight flex items-center gap-1.5 flex-wrap">
                <span className="truncate">Éclat de Boîte</span>
                <span className="hidden sm:inline-block text-[11px] font-semibold px-2 py-0.5 rounded bg-brand-gold/15 text-brand-gold-dark whitespace-nowrap">إشراقة العلب</span>
              </span>
              <span className="text-[10px] text-stone-500 font-medium truncate">مستلزمات تعليب وعرض المجوهرات الفاخرة</span>
            </div>
          </Link>

          {/* Search Bar (Desktop) */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-6">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="ابحث عن علب خواتم، أطقم، حوامل عرض، أكياس..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-full border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/50 focus:border-brand-gold transition-all"
              />
              <button
                type="submit"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-brand-gold transition-colors"
                aria-label="بحث"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Actions: Cart */}
          <div className="flex items-center gap-3">
            {/* Cart Trigger */}
            <button
              onClick={openDrawer}
              className="relative flex items-center justify-center p-2.5 rounded-full bg-brand-gold/10 hover:bg-brand-gold/20 text-brand-gold-dark transition-all group"
              aria-label="سلة التسوق"
            >
              <ShoppingBag className="w-6 h-6 transition-transform group-hover:scale-110" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-emerald text-white text-[11px] font-bold rounded-full w-5 h-5 flex items-center justify-center ring-2 ring-white animate-pulse">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden pb-3">
          <form onSubmit={handleSearch} className="relative w-full">
            <input
              type="text"
              placeholder="ابحث عن علب، حوامل، أكياس..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm rounded-full border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/50 transition-all"
            />
            <button
              type="submit"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-brand-gold"
              aria-label="بحث"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-stone-100 bg-white px-4 py-3 space-y-2 shadow-lg">
          <Link
            href="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block py-2 text-stone-800 font-medium hover:text-brand-gold transition-colors"
          >
            الرئيسية وكل المنتجات
          </Link>
          <Link
            href="/cart"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block py-2 text-stone-800 font-medium hover:text-brand-gold transition-colors"
          >
            سلة التسوق ({itemCount})
          </Link>
        </div>
      )}
    </header>
  );
}
