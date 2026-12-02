'use client';

import React from 'react';
import { Layers, CheckCircle2 } from 'lucide-react';
import { PriceTier } from '@/types';
import { formatPrice } from '@/lib/pricing';

interface PriceTierTableProps {
  basePrice: number;
  tiers: PriceTier[];
  currentQuantity: number;
}

export default function PriceTierTable({
  basePrice,
  tiers,
  currentQuantity,
}: PriceTierTableProps) {
  if (!tiers || tiers.length === 0) return null;

  // ترتيب الشرائح تصاعدياً حسب الحد الأدنى للكمية
  const sortedTiers = [...tiers].sort((a, b) => a.min_quantity - b.min_quantity);

  // بناء نطاقات واضحة (Range)
  // الشريحة الأساسية: من 1 حتى (min_quantity للشريحة الأولى - 1)
  const firstMin = sortedTiers[0].min_quantity;
  const baseRange = {
    label: firstMin > 1 ? `من 1 إلى ${firstMin - 1} قطعة` : '1 قطعة',
    unit_price: basePrice,
    min: 1,
    max: firstMin - 1,
    isActive: currentQuantity < firstMin,
    discountPercent: 0,
  };

  const formattedTiers = sortedTiers.map((tier, idx) => {
    const nextTier = sortedTiers[idx + 1];
    const maxQty = nextTier ? nextTier.min_quantity - 1 : null;
    const label = maxQty
      ? `من ${tier.min_quantity} إلى ${maxQty} قطعة`
      : `${tier.min_quantity} قطعة فأكثر`;

    const isActive =
      currentQuantity >= tier.min_quantity &&
      (!nextTier || currentQuantity < nextTier.min_quantity);

    const discountPercent = Math.round(
      ((basePrice - tier.unit_price) / basePrice) * 100
    );

    return {
      label,
      unit_price: tier.unit_price,
      min: tier.min_quantity,
      max: maxQty,
      isActive,
      discountPercent,
    };
  });

  const allRows = [baseRange, ...formattedTiers];

  return (
    <div className="bg-stone-50 border border-brand-gold/30 rounded-2xl p-5 my-6">
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-brand-gold/20 text-brand-gold-dark">
            <Layers className="w-4 h-4" />
          </div>
          <h4 className="text-sm font-bold text-stone-900">
            جدول تدرج الأسعار (خصومات الجملة)
          </h4>
        </div>
        <span className="text-[11px] font-semibold text-brand-emerald bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
          توفير تلقائي عند زيادة الكمية
        </span>
      </div>

      <p className="text-xs text-stone-500 mb-3">
        السعر ينخفض آلياً في الفاتورة والسلة بمجرد الوصول للكمية المحددة:
      </p>

      {/* Grid or Table */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {allRows.map((row, index) => {
          return (
            <div
              key={index}
              className={`p-3 rounded-xl border text-center transition-all relative ${
                row.isActive
                  ? 'bg-white border-brand-gold ring-2 ring-brand-gold/40 shadow-sm'
                  : 'bg-white/60 border-stone-200 hover:bg-white'
              }`}
            >
              {row.isActive && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-brand-gold text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                  <CheckCircle2 className="w-2.5 h-2.5" />
                  <span>الشريحة المفعلة</span>
                </div>
              )}

              <span className="block text-xs text-stone-500 font-medium mt-1">
                {row.label}
              </span>

              <div className="mt-1 flex items-baseline justify-center gap-1">
                <span
                  className={`text-base font-extrabold ${
                    row.isActive ? 'text-brand-gold-dark' : 'text-stone-900'
                  }`}
                >
                  {formatPrice(row.unit_price)}
                </span>
                <span className="text-[10px] text-stone-400">/ للقطعة</span>
              </div>

              {row.discountPercent > 0 && (
                <span className="inline-block mt-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                  خصم {row.discountPercent}%
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
