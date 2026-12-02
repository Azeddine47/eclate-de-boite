import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ProductForm from '@/components/admin/ProductForm';

export default function NewProductPage() {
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
            إضافة منتج جديد للكتالوج
          </h1>
          <p className="text-xs text-stone-500">
            أدخل مواصفات العلبة أو الحامل، الألوان المتاحة، وشرائح أسعار الجملة
          </p>
        </div>
      </div>

      <ProductForm isEditing={false} />
    </div>
  );
}
