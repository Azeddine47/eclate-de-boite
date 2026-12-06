'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowRight,
  ShoppingBag,
  Truck,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Info,
} from 'lucide-react';
import { getProductById, getCategories, getProducts } from '@/lib/data-service';
import { Product, ProductColor, Category } from '@/types';
import { calculateUnitPrice, getActiveTierInfo, formatPrice } from '@/lib/pricing';
import { trackViewContent, trackAddToCart } from '@/lib/analytics';
import { useCartStore } from '@/store/useCartStore';
import PriceTierTable from '@/components/products/PriceTierTable';
import ColorSelector from '@/components/products/ColorSelector';
import QuantitySelector from '@/components/products/QuantitySelector';
import ProductCard from '@/components/products/ProductCard';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params?.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAddedSuccess, setIsAddedSuccess] = useState<boolean>(false);

  const { addItem, openDrawer } = useCartStore();

  useEffect(() => {
    async function loadProduct() {
      if (!productId) return;
      setIsLoading(true);
      try {
        const [prod, cats] = await Promise.all([
          getProductById(productId),
          getCategories(),
        ]);
        if (prod) {
          setProduct(prod);
          const matchedCat = prod.category || cats.find((c) => c.id === prod.category_id) || null;
          setCategory(matchedCat);

          if (prod.colors && prod.colors.length > 0) {
            const firstAvailable = prod.colors.find((c) => c.is_available !== false) || prod.colors[0];
            setSelectedColor(firstAvailable);
          }

          trackViewContent({
            id: prod.id,
            name: prod.name,
            price: prod.base_price,
          });

          if (prod.category_id) {
            const sameCatProds = await getProducts(prod.category_id);
            setRelatedProducts(sameCatProds.filter((p) => p.id !== prod.id).slice(0, 4));
          }
        }
      } catch (e) {
        console.error('Error loading product', e);
      } finally {
        setIsLoading(false);
      }
    }
    loadProduct();
  }, [productId]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <RefreshCw className="w-8 h-8 text-brand-gold animate-spin" />
        <p className="text-xs text-stone-500 font-medium">جاري تجهيز تفاصيل المنتج...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-stone-800">المنتج غير موجود</h2>
        <p className="text-xs text-stone-500">
          يبدو أن المنتج المطلوب غير متوفر أو تم نقله.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-brand-gold text-white text-xs font-bold hover:bg-brand-gold-dark"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للمتجر</span>
        </Link>
      </div>
    );
  }

  const activeColor = selectedColor || product.colors[0] || {
    color_name: 'افتراضي',
    hex_code: '#B89B5E',
    image_url: '/images/IMG-20261031-WA0060.jpg',
    is_available: true,
  };

  const isOutOfStock = product.stock_status === 'out_of_stock';
  const tierInfo = getActiveTierInfo(
    product.base_price,
    product.has_tiered_pricing,
    product.price_tiers,
    quantity
  );

  const lineTotal = quantity * tierInfo.appliedPrice;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem(product, activeColor, quantity);
    trackAddToCart({
      id: product.id,
      name: product.name,
      quantity,
      price: tierInfo.appliedPrice,
    });
    setIsAddedSuccess(true);
    setTimeout(() => {
      setIsAddedSuccess(false);
    }, 2500);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addItem(product, activeColor, quantity);
    trackAddToCart({
      id: product.id,
      name: product.name,
      quantity,
      price: tierInfo.appliedPrice,
    });
    router.push('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-stone-500 mb-8 overflow-x-auto whitespace-nowrap">
        <Link href="/" className="hover:text-brand-gold transition-colors">
          الرئيسية
        </Link>
        <span>/</span>
        {category ? (
          <Link
            href={`/?category=${category.id}#products-section`}
            className="hover:text-brand-gold transition-colors text-stone-600"
          >
            {category.name}
          </Link>
        ) : (
          <span className="text-stone-400">المنتجات</span>
        )}
        <span>/</span>
        <span className="text-stone-900 font-bold line-clamp-1">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        
        {/* Left Column (RTL: right side) - Image Gallery */}
        <div className="lg:col-span-6 min-w-0 space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden border border-stone-200 bg-white shadow-card">
            {/* Main Image linked to Selected Color */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeColor.image_url}
              alt={`${product.name} - ${activeColor.color_name}`}
              className="w-full h-full object-cover transition-all duration-500"
            />

            {/* Badges */}
            <div className="absolute top-4 right-4 flex flex-col gap-2">
              {product.has_tiered_pricing && (
                <span className="text-xs font-bold bg-brand-emerald text-brand-gold-soft px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
                  <span>تدرج أسعار الجملة</span>
                </span>
              )}
              {isOutOfStock ? (
                <span className="text-xs font-bold bg-red-600 text-white px-3 py-1.5 rounded-full shadow-sm">
                  نفد المخزون
                </span>
              ) : (
                <span className="text-xs font-bold bg-white/95 text-stone-800 px-3 py-1.5 rounded-full shadow-sm border border-stone-200">
                  متوفر للطلب الفوري
                </span>
              )}
            </div>
          </div>

          {/* Color Thumbnails */}
          {product.colors && product.colors.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {product.colors.map((c) => {
                const isSelected = activeColor.color_name === c.color_name;
                return (
                  <button
                    key={c.color_name}
                    onClick={() => setSelectedColor(c)}
                    className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                      isSelected
                        ? 'border-brand-gold ring-2 ring-brand-gold/40 shadow-sm'
                        : 'border-stone-200 hover:border-stone-300 opacity-80 hover:opacity-100'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.image_url}
                      alt={c.color_name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[9px] font-bold py-0.5 text-center">
                      {c.color_name}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column (RTL: left side) - Product Info & Actions */}
        <div className="lg:col-span-6 min-w-0 space-y-6">
          <div>
            <span className="text-xs font-bold text-brand-gold-dark tracking-wide uppercase">
              مستلزمات مجوهرات فاخرة
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1 leading-snug">
              {product.name}
            </h1>
            
            {/* Price Preview */}
            <div className="mt-4 flex flex-wrap items-baseline gap-2 sm:gap-3">
              <span className="text-3xl font-black text-stone-900">
                {formatPrice(tierInfo.appliedPrice)}
              </span>
              <span className="text-xs text-stone-500 font-medium">/ سعر القطعة بالدينار الجزائري</span>
              {tierInfo.isDiscounted && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  وفرت {tierInfo.savingPercent}% للقطعة
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-stone-600 leading-relaxed border-t border-stone-200/80 pt-4">
            {product.description}
          </p>

          {/* Color Selector */}
          <div className="border-t border-stone-200/80 pt-4">
            <ColorSelector
              colors={product.colors}
              selectedColor={activeColor}
              onSelectColor={(c) => setSelectedColor(c)}
            />
          </div>

          {/* Tiered Pricing Table (Visible only if has_tiered_pricing = true) */}
          {product.has_tiered_pricing && (
            <PriceTierTable
              basePrice={product.base_price}
              tiers={product.price_tiers}
              currentQuantity={quantity}
            />
          )}

          {/* Dynamic Quantity Selector */}
          <div className="border-t border-stone-200/80 pt-4">
            <QuantitySelector
              quantity={quantity}
              onQuantityChange={(q) => setQuantity(q)}
              tierInfo={tierInfo}
              disabled={isOutOfStock}
            />
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-brand-gold hover:bg-brand-gold-dark text-white font-bold text-sm shadow-luxury transition-all active:scale-[0.99] disabled:opacity-50"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>أضف إلى السلة ({formatPrice(lineTotal)})</span>
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                className="flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-stone-900 hover:bg-black text-white font-bold text-sm transition-all active:scale-[0.99] disabled:opacity-50"
              >
                <span>شراء فوري</span>
              </button>
            </div>

            {/* Success Feedback banner */}
            {isAddedSuccess && (
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs animate-fade-in">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>تمت إضافة المنتج للسلة بنجاح!</span>
                </div>
                <button
                  onClick={openDrawer}
                  className="font-bold underline text-emerald-800 hover:text-emerald-950"
                >
                  معاينة السلة
                </button>
              </div>
            )}
          </div>

          {/* Assurance info pills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-stone-200/80 text-xs text-stone-600">
            <div className="flex items-center gap-2 p-3 rounded-xl bg-stone-50 border border-stone-200/60">
              <Truck className="w-4 h-4 text-brand-gold shrink-0" />
              <span>توصيل لكافة الولايات الـ 58 (منزل أو مكتب)</span>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-xl bg-stone-50 border border-stone-200/60">
              <ShieldCheck className="w-4 h-4 text-brand-gold shrink-0" />
              <span>الدفع عند الاستلام مع إمكانية التحقق</span>
            </div>
          </div>

        </div>

      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-10 border-t border-stone-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-extrabold text-stone-900">منتجات مشابهة قد تهمك</h2>
              <p className="text-xs text-stone-500 mt-0.5">
                من نفس قسم {category?.name || 'مستلزمات المجوهرات'}
              </p>
            </div>
            {category && (
              <Link
                href={`/?category=${category.id}#products-section`}
                className="text-xs font-bold text-brand-gold-dark hover:underline"
              >
                عرض القسم كاملاً
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
