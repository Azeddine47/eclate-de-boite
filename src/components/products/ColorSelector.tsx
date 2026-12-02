'use client';

import React from 'react';
import { ProductColor } from '@/types';
import { Check } from 'lucide-react';

interface ColorSelectorProps {
  colors: ProductColor[];
  selectedColor: ProductColor;
  onSelectColor: (color: ProductColor) => void;
}

export default function ColorSelector({
  colors,
  selectedColor,
  onSelectColor,
}: ColorSelectorProps) {
  if (!colors || colors.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-bold text-stone-800">
          اللون المختار: <span className="text-brand-gold-dark font-extrabold">{selectedColor.color_name}</span>
        </label>
        <span className="text-xs text-stone-400">
          ({colors.length} {colors.length === 1 ? 'لون متاح' : 'ألوان متاحة'})
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {colors.map((color) => {
          const isSelected = selectedColor.color_name === color.color_name;
          const isAvailable = color.is_available !== false;
          return (
            <button
              key={color.color_name}
              type="button"
              disabled={!isAvailable}
              onClick={() => isAvailable && onSelectColor(color)}
              title={isAvailable ? color.color_name : `${color.color_name} (غير متوفر حالياً)`}
              className={`group flex items-center gap-2 p-1.5 pl-3 rounded-full border transition-all ${
                !isAvailable
                  ? 'border-stone-200 bg-stone-100 opacity-50 cursor-not-allowed'
                  : isSelected
                  ? 'border-brand-gold bg-brand-gold/10 ring-2 ring-brand-gold/40 shadow-xs'
                  : 'border-stone-200 bg-white hover:border-stone-300'
              }`}
            >
              <div
                className="w-7 h-7 rounded-full border border-stone-200 flex items-center justify-center shadow-xs transition-transform group-hover:scale-105"
                style={{ backgroundColor: color.hex_code }}
              >
                {isSelected && isAvailable && (
                  <Check
                    className={`w-3.5 h-3.5 ${
                      color.hex_code.toLowerCase() === '#ffffff' || color.hex_code.toLowerCase() === '#f4f1ea'
                        ? 'text-stone-800'
                        : 'text-white'
                    }`}
                  />
                )}
              </div>
              <span className={`text-xs font-semibold ${isSelected ? 'text-stone-900' : 'text-stone-600'} ${!isAvailable ? 'line-through' : ''}`}>
                {color.color_name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
