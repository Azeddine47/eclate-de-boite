'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Layers, ArrowLeft } from 'lucide-react';
import { Product } from '@/types';
import { formatPrice } from '@/lib/pricing';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);

  const colors = product.colors && product.colors.length > 0 ? product.colors : [];
  const activeColor = colors[selectedColorIndex] || {
    color_name: 'افتراضي',
    hex_code: '#B89B5E',
    image_url: '/images/IMG-20261031-WA0060.jpg',
    is_available: true,
  };

  const isOutOfStock = product.stock_status === 'out_of_stock';

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-stone-200/80 hover:border-brand-gold/60 shadow-card hover:shadow-luxury transition-all duration-300 flex flex-col">
      {/* Image container */}
      <div className="relative aspect-square overflow-hidden bg-stone-100">
        <Link href={`/products/${product.id}`} className="block w-full h-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeColor.image_url}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
          {product.has_tiered_pricing && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-brand-emerald text-brand-gold-soft px-2.5 py-1 rounded-full shadow-sm backdrop-blur-sm">
              <Layers className="w-3 h-3 text-brand-gold" />
              <span>أسعار جملة متوفرة</span>
            </span>
          )}

          {isOutOfStock && (
            <span className="text-[11px] font-bold bg-stone-800 text-white px-2.5 py-1 rounded-full shadow-sm">
              نفد المخزون
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Color swatches preview */}
          {colors.length > 0 && (
            <div className="flex items-center gap-1.5 mb-2.5">
              {colors.map((c, idx) => (
                <button
                  key={c.color_name}
                  onClick={() => setSelectedColorIndex(idx)}
                  className={`w-4 h-4 rounded-full border transition-all ${
                    selectedColorIndex === idx
                      ? 'ring-2 ring-brand-gold ring-offset-1 scale-110 border-white'
                      : 'border-stone-300 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex_code }}
                  title={c.color_name}
                  aria-label={c.color_name}
                />
              ))}
              <span className="text-[11px] text-stone-400 mr-1.5 font-medium">
                {activeColor.color_name}
              </span>
            </div>
          )}

          {/* Title */}
          <Link href={`/products/${product.id}`} className="block">
            <h3 className="text-sm font-bold text-stone-900 group-hover:text-brand-gold-dark transition-colors line-clamp-2 leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Description snippet */}
          <p className="text-xs text-stone-500 mt-1 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Pricing & CTA */}
        <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-stone-400 block font-medium">
              {product.has_tiered_pricing ? 'يبدأ من' : 'السعر للوحدة'}
            </span>
            <span className="text-base font-extrabold text-stone-900">
              {formatPrice(
                product.has_tiered_pricing && product.price_tiers.length > 0
                  ? Math.min(
                      product.base_price,
                      ...product.price_tiers.map((t) => t.unit_price)
                    )
                  : product.base_price
              )}
            </span>
          </div>

          <Link
            href={`/products/${product.id}`}
            className="inline-flex items-center gap-1 text-xs font-bold px-3.5 py-2 rounded-xl bg-stone-100 text-stone-800 hover:bg-brand-gold hover:text-white transition-all group/btn"
          >
            <span>التفاصيل</span>
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover/btn:-translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
