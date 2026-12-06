'use client';

import React, { Suspense, useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Sparkles, Layers, Package, ArrowLeft, Search, RefreshCw, PhoneCall } from 'lucide-react';
import { getCategories, getProducts } from '@/lib/data-service';
import { Category, Product } from '@/types';
import ProductCard from '@/components/products/ProductCard';

function HomeContent() {
  const searchParams = useSearchParams();
  const searchParam = searchParams.get('search') || '';
  const categoryParam = searchParams.get('category') || 'all';

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryParam);
  const [searchQuery, setSearchQuery] = useState<string>(searchParam);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [, startTransition] = useTransition();

  // تحميل البيانات
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [cats, prods] = await Promise.all([
          getCategories(),
          getProducts(selectedCategory === 'all' ? undefined : selectedCategory, searchQuery),
        ]);
        setCategories(cats);
        setProducts(prods);
      } catch (e) {
        console.error('Failed to load products/categories', e);
      } finally {
        setIsLoading(false);
      }
    }

    startTransition(() => {
      loadData();
    });
  }, [selectedCategory, searchQuery]);

  // تحديث البحث والتصنيف عند تغير الرابط
  useEffect(() => {
    if (searchParam !== searchQuery) {
      setSearchQuery(searchParam);
    }
  }, [searchParam, searchQuery]);

  useEffect(() => {
    if (categoryParam && categoryParam !== selectedCategory) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);

  return (
    <div className="space-y-16 pb-16">
      
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-stone-900 via-brand-emerald to-stone-950 text-white py-16 md:py-24">
        {/* Decorative background glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-brand-gold/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            
            {/* Hero Text */}
            <div className="lg:col-span-7 min-w-0 space-y-6 text-center lg:text-right">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-gold/20 border border-brand-gold/40 text-brand-gold-soft text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
                <span>أفضل مزود لعلب ومستلزمات محلات المجوهرات بالجزائر • Éclat de Boîte</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                فخامة التقديم التي تليق <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-gold-light via-brand-gold to-amber-200">
                  ببريق مجوهراتك
                </span>
              </h1>

              <p className="text-stone-300 text-sm sm:text-base max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                علب مخصصة ومطبوعة بختم ذهبي ملكي، صواني عرض خواتم مخملية، مانيكانات فاخرة، وحافظات ساعات وأساور بأسعار تفاضلية وتدرج كميات لـ 58 ولاية.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <a
                  href="#products-section"
                  className="px-8 py-3.5 rounded-full bg-brand-gold hover:bg-brand-gold-dark text-white font-bold text-sm shadow-luxury transition-all transform active:scale-95"
                >
                  استكشف التشكيلة الآن
                </a>
                <a
                  href="tel:0658232416"
                  className="px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-sm backdrop-blur-sm border border-white/20 transition-all flex items-center gap-2"
                >
                  <PhoneCall className="w-4 h-4 text-brand-gold" />
                  <span>تواصل معنا</span>
                </a>
              </div>

              {/* Quick stats pills */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-stone-800/80 max-w-lg mx-auto lg:mx-0 text-center">
                <div>
                  <div className="text-xl sm:text-2xl font-black text-brand-gold">58</div>
                  <div className="text-[11px] text-stone-400">ولاية نشحن إليها</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-brand-gold">100%</div>
                  <div className="text-[11px] text-stone-400">نوعية رفيعة</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-brand-gold">COD</div>
                  <div className="text-[11px] text-stone-400">الدفع عند الاستلام</div>
                </div>
              </div>
            </div>

            {/* Hero Image Showcase */}
            <div className="lg:col-span-5 min-w-0 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="rounded-3xl overflow-hidden border-2 border-brand-gold/40 shadow-2xl relative aspect-[4/5] bg-stone-900 group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/IMG-20261031-WA0060.jpg"
                    alt="علب مجوهرات فاخرة Éclat de Boîte"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 pt-12 text-white">
                    <span className="text-xs uppercase tracking-wider text-brand-gold font-bold flex items-center gap-1.5 mb-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Éclat de Boîte • إشراقة العلب</span>
                    </span>
                    <h3 className="text-base sm:text-lg font-bold leading-snug">
                      طباعة ذهبية حرارية فاخرة على العلب المخصصة
                    </h3>
                  </div>
                </div>

                {/* Floating Wholesale Discount Badge */}
                <div className="absolute top-3 left-3 sm:-top-4 sm:-left-4 z-20 bg-white/95 backdrop-blur-sm text-stone-900 py-2.5 px-3.5 sm:py-3 sm:px-4 rounded-2xl shadow-luxury border border-brand-gold/40 flex items-center gap-2.5 sm:gap-3 max-w-[calc(100%-1.5rem)]">
                  <div className="p-2 sm:p-2.5 rounded-xl bg-brand-emerald text-brand-gold shrink-0">
                    <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-stone-900 truncate">أسعار الجملة للكميات</div>
                    <div className="text-[11px] text-stone-500 font-medium truncate">تخفيضات آلية تبدأ من 10 قطع</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. Category Grid Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-bold text-brand-gold-dark uppercase tracking-wider">التصنيفات المميزة</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            اختر ما يناسب نشاطك التجاري
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id === selectedCategory ? 'all' : cat.id);
                document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`group text-right p-3 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
                selectedCategory === cat.id
                  ? 'border-brand-gold bg-brand-gold/10 ring-2 ring-brand-gold/40 shadow-sm'
                  : 'border-stone-200/90 bg-white hover:border-brand-gold/50 shadow-card hover:-translate-y-1'
              }`}
            >
              <div className="aspect-square rounded-xl overflow-hidden bg-stone-100 mb-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900 group-hover:text-brand-gold-dark transition-colors line-clamp-1">
                  {cat.name}
                </h4>
                <span className="text-[10px] text-stone-400 flex items-center gap-1 mt-0.5">
                  تصفح القسم <ArrowLeft className="w-2.5 h-2.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Products Section with Filters & Search */}
      <section id="products-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        
        {/* Section Header with Filter Pills */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-200">
          <div>
            <h2 className="text-2xl font-extrabold text-stone-900">
              كتالوج المنتجات
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              عرض المنتجات المتاحة مع إمكانية المعاينة بالألوان والكميات
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 w-full md:w-auto max-w-full min-w-0 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === 'all'
                  ? 'bg-brand-emerald text-brand-gold-soft shadow-xs'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              جميع المنتجات ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-brand-emerald text-brand-gold-soft shadow-xs'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Active Search indicator */}
        {searchQuery && (
          <div className="mt-4 flex items-center justify-between p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-amber-700" />
              <span>نتائج البحث عن: <strong>&ldquo;{searchQuery}&rdquo;</strong></span>
            </div>
            <button
              onClick={() => setSearchQuery('')}
              className="text-stone-500 hover:text-stone-800 font-bold"
            >
              إلغاء البحث
            </button>
          </div>
        )}

        {/* Products Grid */}
        <div className="mt-8">
          {isLoading ? (
            <div className="py-20 text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-brand-gold animate-spin mx-auto" />
              <p className="text-xs text-stone-500 font-medium">جاري تحميل المنتجات...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="py-20 text-center max-w-sm mx-auto space-y-4">
              <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center text-stone-400 mx-auto">
                <Package className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-stone-800">لا توجد منتجات مطابقة</h3>
              <p className="text-xs text-stone-500">
                لم نجد منتجات في هذا القسم أو بكلمات البحث المحددة. جرب تغيير خيارات التصفية.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="px-5 py-2 rounded-full bg-brand-gold text-white text-xs font-bold hover:bg-brand-gold-dark transition-colors"
              >
                عرض كافة المنتجات
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Wholesale / Custom Orders Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-stone-900 via-stone-800 to-brand-emerald text-white p-8 md:p-12 relative overflow-hidden border border-brand-gold/30">
          <div className="max-w-2xl space-y-4 relative z-10">
            <span className="text-xs font-bold text-brand-gold uppercase tracking-wider">طلبيات المحلات وتجار الجملة</span>
            <h3 className="text-2xl sm:text-3xl font-extrabold leading-snug">
              هل تمتلك متجر مجوهرات أو علامة تجارية خاصة؟
            </h3>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              نوفر لك كميات كرتونية ومطبوعات مخصصة بأسعار مباشرة من المصنع، مع إمكانية التوصيل لباب متجرك في أي ولاية جزائرية مع دفع آمن عند الاستلام.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <a
                href="tel:0658232416"
                className="px-6 py-3 rounded-full bg-brand-gold hover:bg-brand-gold-dark text-white font-bold text-xs shadow-md transition-all inline-flex items-center gap-1.5"
              >
                <span>اتصل بفريق المبيعات التجارية</span>
                <span dir="ltr" className="inline-block font-mono">(0658232416)</span>
              </a>
              <span className="text-xs text-stone-400">
                أو اطلب مباشرة عبر الموقع للاستفادة من تخفيضات الشرائح التلقائية
              </span>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center">
          <RefreshCw className="w-8 h-8 text-brand-gold animate-spin mx-auto" />
          <p className="text-xs text-stone-500 mt-2">جاري تجهيز متجر Éclat de Boîte...</p>
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
