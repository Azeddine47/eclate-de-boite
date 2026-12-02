'use client';

import React from 'react';
import Link from 'next/link';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowLeft, Tag } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { formatPrice } from '@/lib/pricing';

export default function CartDrawer() {
  const { items, isDrawerOpen, closeDrawer, updateQuantity, removeItem, getSubtotal } = useCartStore();
  const subtotal = getSubtotal();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={closeDrawer}
        className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 left-0 max-w-full flex">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          
          {/* Header */}
          <div className="px-6 py-5 border-b border-stone-200 flex items-center justify-between bg-stone-50">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-brand-gold" />
              <h2 className="text-lg font-bold text-stone-900">سلة المشتريات</h2>
              <span className="text-xs bg-stone-200 text-stone-700 px-2 py-0.5 rounded-full font-medium">
                {items.length} {items.length === 1 ? 'منتج' : 'منتجات'}
              </span>
            </div>
            <button
              onClick={closeDrawer}
              className="p-2 rounded-full hover:bg-stone-200 text-stone-500 hover:text-stone-800 transition-colors"
              aria-label="إغلاق السلة"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-brand-gold/10 flex items-center justify-center text-brand-gold">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-stone-800">السلة فارغة حالياً</h3>
                <p className="text-xs text-stone-500 max-w-xs mx-auto">
                  تصفح مجموعتنا الفاخرة من علب وخامات عرض المجوهرات وأضف ما يناسبك
                </p>
                <button
                  onClick={closeDrawer}
                  className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-gold text-white text-xs font-bold hover:bg-brand-gold-dark transition-colors shadow-sm"
                >
                  تصفح المنتجات
                </button>
              </div>
            ) : (
              items.map((item) => {
                const isWholesaleApplied = item.appliedUnitPrice < item.product.base_price;
                return (
                  <div
                    key={`${item.product.id}-${item.selectedColor.color_name}`}
                    className="flex gap-4 p-4 rounded-xl border border-stone-100 bg-stone-50/50 hover:bg-stone-50 transition-colors relative"
                  >
                    {/* Thumbnail */}
                    <div className="w-20 h-20 rounded-lg overflow-hidden border border-stone-200 bg-white shrink-0 relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.selectedColor.image_url || item.product.colors[0]?.image_url}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-stone-900 line-clamp-1">
                          {item.product.name}
                        </h4>
                        
                        {/* Selected Color indicator */}
                        <div className="flex items-center gap-1.5 mt-1 text-[11px] text-stone-500">
                          <span
                            className="w-3 h-3 rounded-full border border-stone-300 inline-block shrink-0"
                            style={{ backgroundColor: item.selectedColor.hex_code }}
                          />
                          <span>اللون: {item.selectedColor.color_name}</span>
                        </div>

                        {/* Wholesale badge if applied */}
                        {isWholesaleApplied && (
                          <div className="inline-flex items-center gap-1 mt-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            <Tag className="w-3 h-3" />
                            <span>سعر الجملة مفعل ({formatPrice(item.appliedUnitPrice)} للقطعة)</span>
                          </div>
                        )}
                      </div>

                      {/* Quantity & Price */}
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-stone-200 rounded-lg bg-white overflow-hidden">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.selectedColor.color_name,
                                item.quantity - 1
                              )
                            }
                            className="p-1 hover:bg-stone-100 text-stone-600 transition-colors"
                            aria-label="تقليل الكمية"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-stone-800">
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
                            className="p-1 hover:bg-stone-100 text-stone-600 transition-colors"
                            aria-label="زيادة الكمية"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-left">
                          <span className="text-xs font-extrabold text-brand-emerald">
                            {formatPrice(item.lineTotal)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Remove button */}
                    <button
                      onClick={() =>
                        removeItem(item.product.id, item.selectedColor.color_name)
                      }
                      className="absolute top-2 left-2 p-1 text-stone-400 hover:text-red-500 transition-colors"
                      title="حذف العنصر"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {items.length > 0 && (
            <div className="p-6 border-t border-stone-200 bg-stone-50 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-stone-500 font-medium">المجموع الفرعي:</span>
                <span className="text-base font-extrabold text-stone-900">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <p className="text-[11px] text-stone-400">
                * تكلفة التوصيل تُحتسب تلقائياً في الخطوة التالية حسب الولاية المختارة
              </p>

              <div className="space-y-2">
                <Link
                  href="/checkout"
                  onClick={closeDrawer}
                  className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-brand-gold hover:bg-brand-gold-dark text-white font-bold text-sm shadow-md transition-all active:scale-[0.99]"
                >
                  <span>متابعة إتمام الطلب (الدفع عند الاستلام)</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>

                <button
                  onClick={closeDrawer}
                  className="w-full py-2.5 text-center text-xs font-bold text-stone-600 hover:text-stone-900 transition-colors"
                >
                  متابعة التسوق
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
