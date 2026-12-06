'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, ArrowLeft, Trash2, Plus, Minus, Tag, ShieldCheck, RefreshCw } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { formatPrice } from '@/lib/pricing';

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, getSubtotal } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const subtotal = getSubtotal();

  if (!mounted) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <RefreshCw className="w-8 h-8 text-brand-gold animate-spin" />
        <p className="text-xs text-stone-500 font-medium">جاري تحميل سلة المشتريات...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
      <div className="flex items-center justify-between pb-6 border-b border-stone-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
            سلة المشتريات
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            راجع مشترياتك وتأكد من الاستفادة من أسعار وتخفيضات الجملة
          </p>
        </div>

        {items.length > 0 && (
          <button
            onClick={clearCart}
            className="text-xs text-red-600 hover:text-red-700 font-bold transition-colors"
          >
            إفراغ السلة
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-24 text-center max-w-sm mx-auto space-y-4">
          <div className="w-20 h-20 rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold mx-auto">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h2 className="text-lg font-bold text-stone-800">السلة فارغة حالياً</h2>
          <p className="text-xs text-stone-500">
            لم تقم بإضافة أي علب أو حوامل مجوهرات حتى الآن. تصفح المتجر واختر ما يناسبك.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-brand-gold text-white font-bold text-xs hover:bg-brand-gold-dark transition-all shadow-md"
          >
            <span>تصفح المنتجات</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Items list */}
          <div className="lg:col-span-8 min-w-0 space-y-4">
            {items.map((item) => {
              const isWholesaleApplied = item.appliedUnitPrice < item.product.base_price;
              return (
                <div
                  key={`${item.product.id}-${item.selectedColor.color_name}`}
                  className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-card flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between"
                >
                  <div className="flex gap-4 items-center">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.selectedColor.image_url || item.product.colors[0]?.image_url}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div>
                      <Link
                        href={`/products/${item.product.id}`}
                        className="text-sm font-bold text-stone-900 hover:text-brand-gold-dark transition-colors line-clamp-1"
                      >
                        {item.product.name}
                      </Link>

                      <div className="flex items-center gap-2 mt-1 text-xs text-stone-500">
                        <span
                          className="w-3 h-3 rounded-full border border-stone-300"
                          style={{ backgroundColor: item.selectedColor.hex_code }}
                        />
                        <span>اللون: {item.selectedColor.color_name}</span>
                      </div>

                      {isWholesaleApplied && (
                        <div className="inline-flex items-center gap-1 mt-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          <Tag className="w-3 h-3" />
                          <span>سعر الجملة مفعل ({formatPrice(item.appliedUnitPrice)} للقطعة)</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quantity & Line Total */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                    <div className="flex items-center border border-stone-300 rounded-xl bg-stone-50 overflow-hidden">
                      <button
                        onClick={() =>
                          updateQuantity(
                            item.product.id,
                            item.selectedColor.color_name,
                            item.quantity - 1
                          )
                        }
                        className="p-2 text-stone-600 hover:bg-stone-200 transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-10 text-center text-xs font-bold text-stone-900">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateQuantity(
                            item.product.id,
                            item.selectedColor.color_name,
                            item.quantity + 1
                          )
                        }
                        className="p-2 text-stone-600 hover:bg-stone-200 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-left min-w-[90px]">
                      <span className="block text-xs text-stone-400">الإجمالي:</span>
                      <span className="text-sm font-extrabold text-stone-900">
                        {formatPrice(item.lineTotal)}
                      </span>
                    </div>

                    <button
                      onClick={() =>
                        removeItem(item.product.id, item.selectedColor.color_name)
                      }
                      className="p-2 text-stone-400 hover:text-red-600 transition-colors"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary box */}
          <div className="lg:col-span-4 min-w-0 bg-white p-6 rounded-2xl border border-stone-200 shadow-card space-y-5 sticky top-28">
            <h3 className="text-base font-bold text-stone-900 pb-3 border-b border-stone-100">
              ملخص الفاتورة
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>المجموع الفرعي للمنتجات:</span>
                <span className="font-bold text-stone-900">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>تكلفة الشحن:</span>
                <span className="font-medium text-brand-gold-dark">تُحسب في الخطوة التالية</span>
              </div>
            </div>

            <div className="pt-3 border-t border-stone-200 flex justify-between items-baseline">
              <span className="text-sm font-bold text-stone-900">المجموع المبدئي:</span>
              <span className="text-xl font-black text-brand-emerald">
                {formatPrice(subtotal)}
              </span>
            </div>

            <Link
              href="/checkout"
              className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-xl bg-brand-gold hover:bg-brand-gold-dark text-white font-bold text-sm shadow-luxury transition-all active:scale-[0.99]"
            >
              <span>متابعة الشراء (الدفع عند الاستلام)</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <div className="pt-3 border-t border-stone-100 flex items-center justify-center gap-2 text-stone-500 text-[11px]">
              <ShieldCheck className="w-4 h-4 text-brand-gold" />
              <span>دفع نقدي آمن عند استلام طلبيتك وفحصها</span>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
