'use client';

import React from 'react';
import { Plus, Minus, TrendingDown } from 'lucide-react';
import { ActiveTierInfo, formatPrice } from '@/lib/pricing';

interface QuantitySelectorProps {
  quantity: number;
  onQuantityChange: (qty: number) => void;
  tierInfo: ActiveTierInfo;
  disabled?: boolean;
}

export default function QuantitySelector({
  quantity,
  onQuantityChange,
  tierInfo,
  disabled = false,
}: QuantitySelectorProps) {
  const handleIncrease = () => {
    onQuantityChange(quantity + 1);
  };

  const handleDecrease = () => {
    if (quantity > 1) {
      onQuantityChange(quantity - 1);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value.replace(/[^0-9]/g, ''), 10);
    if (!isNaN(val) && val >= 1) {
      onQuantityChange(val);
    } else if (e.target.value === '') {
      onQuantityChange(1);
    }
  };

  const lineTotal = quantity * tierInfo.appliedPrice;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-stone-50 border border-stone-200">
        
        {/* Quantity control */}
        <div>
          <label className="block text-xs font-bold text-stone-700 mb-1.5">
            تحديد الكمية المطلوبة:
          </label>
          <div className="flex items-center border border-stone-300 rounded-xl bg-white overflow-hidden w-fit shadow-xs">
            <button
              type="button"
              onClick={handleDecrease}
              disabled={disabled || quantity <= 1}
              className="p-3 text-stone-600 hover:bg-stone-100 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
              aria-label="إنقاص الكمية"
            >
              <Minus className="w-4 h-4" />
            </button>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={quantity}
              onChange={handleInputChange}
              disabled={disabled}
              className="w-16 text-center text-sm font-extrabold text-stone-900 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleIncrease}
              disabled={disabled}
              className="p-3 text-stone-600 hover:bg-stone-100 disabled:opacity-40 transition-colors"
              aria-label="زيادة الكمية"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Real-time price calculation */}
        <div className="text-right sm:text-left sm:border-r sm:border-stone-200 sm:pr-6">
          <div className="text-xs text-stone-500 font-medium">سعر القطعة المطبق:</div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-brand-gold-dark">
              {formatPrice(tierInfo.appliedPrice)}
            </span>
            {tierInfo.isDiscounted && (
              <span className="text-xs line-through text-stone-400">
                {formatPrice(tierInfo.basePrice)}
              </span>
            )}
          </div>
          <div className="text-xs text-stone-600 font-bold mt-1">
            الإجمالي: <span className="text-stone-900 font-extrabold text-sm">{formatPrice(lineTotal)}</span>
          </div>
        </div>

      </div>

      {/* Motivational Next Tier Helper */}
      {tierInfo.nextTier && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
          <TrendingDown className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            وفّر أكثر! أضف <strong>{tierInfo.nextTier.neededMore}</strong> {tierInfo.nextTier.neededMore === 1 ? 'قطعة إضافية' : 'قطع إضافية'} لتحصل على سعر <strong>{formatPrice(tierInfo.nextTier.unit_price)}</strong> للقطعة الواحدة.
          </span>
        </div>
      )}
    </div>
  );
}
