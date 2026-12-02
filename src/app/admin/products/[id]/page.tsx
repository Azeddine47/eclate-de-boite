'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { getProductById } from '@/lib/data-service';
import { Product } from '@/types';
import ProductForm from '@/components/admin/ProductForm';

export default function EditProductPage() {
  const params = useParams();
  const id = params?.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!id) return;
      setIsLoading(true);
      try {
        const prod = await getProductById(id);
        setProduct(prod);
      } catch (e) {
        console.error('Failed to load product for editing', e);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [id]);

  if (isLoading) {
    return (
      <div className="py-20 text-center space-y-2">
        <RefreshCw className="w-6 h-6 text-brand-gold animate-spin mx-auto" />
        <p className="text-xs text-stone-500">جاري تحميل بيانات المنتج للتعديل...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-20 text-center space-y-3">
        <h2 className="text-base font-bold text-stone-800">المنتج غير موجود</h2>
        <Link
          href="/admin/products"
          className="text-xs font-bold text-brand-gold hover:underline"
        >
          العودة لقائمة المنتجات
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-stone-200">
        <Link
          href="/admin/products"
          className="p-2 rounded-xl bg-white border border-stone-200 text-stone-600 hover:text-stone-900 transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-xl font-extrabold text-stone-900">
            تعديل المنتج: {product.name}
          </h1>
          <p className="text-xs text-stone-500">
            تحديث تفاصيل الأسعار، الألوان، والمخزون
          </p>
        </div>
      </div>

      <ProductForm initialProduct={product} isEditing={true} />
    </div>
  );
}
