'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Package,
  PlusCircle,
  Search,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  Layers,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { getAllProductsAdmin, getCategories, deleteProduct, saveProduct } from '@/lib/data-service';
import { Product, Category } from '@/types';
import { formatPrice } from '@/lib/pricing';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        getAllProductsAdmin(),
        getCategories(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (e) {
      console.error('Failed to load products', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`هل أنت متأكد من رغبتك في حذف المنتج: "${name}"؟`)) {
      setIsDeletingId(id);
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setIsDeletingId(null);
    }
  };

  const handleToggleActive = async (product: Product) => {
    const updated = { ...product, is_active: !product.is_active };
    await saveProduct(updated);
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? updated : p))
    );
  };

  const filteredProducts = products.filter((p) => {
    const matchesCat =
      selectedCategory === 'all' || p.category_id === selectedCategory;
    const matchesSearch =
      search.trim() === '' ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Page Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            إدارة كتالوج المنتجات
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            إضافة وتعديل علب الخواتم، الأطقم، حوامل العرض وشرائح الأسعار
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-gold hover:bg-brand-gold-dark text-white text-xs font-bold shadow-sm transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>إضافة منتج جديد</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-card flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="ابحث بالاسم أو الوصف..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pr-10 pl-4 py-2.5 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/40"
          />
          <Search className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
        </div>

        {/* Category filter */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
              selectedCategory === 'all'
                ? 'bg-stone-900 text-white'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            الكل ({products.length})
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                selectedCategory === c.id
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-card overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center space-y-2">
            <RefreshCw className="w-6 h-6 text-brand-gold animate-spin mx-auto" />
            <p className="text-xs text-stone-500">جاري تحميل المنتجات...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-20 text-center max-w-sm mx-auto space-y-3">
            <Package className="w-10 h-10 text-stone-300 mx-auto" />
            <h3 className="text-sm font-bold text-stone-800">لا توجد منتجات</h3>
            <p className="text-xs text-stone-500">
              لم نجد أي منتجات تطابق معايير التصفية المحددة.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-stone-500">
                <tr>
                  <th className="py-3.5 pr-4">المنتج</th>
                  <th className="py-3.5">السعر الأساسي</th>
                  <th className="py-3.5">الألوان المتاحة</th>
                  <th className="py-3.5">تدرج الجملة</th>
                  <th className="py-3.5">المخزون</th>
                  <th className="py-3.5">الحالة</th>
                  <th className="py-3.5 pl-4 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredProducts.map((p) => {
                  const firstColor = p.colors?.[0];
                  return (
                    <tr key={p.id} className="hover:bg-stone-50/70 transition-colors">
                      {/* Product Name & Thumb */}
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl overflow-hidden border border-stone-200 bg-stone-100 shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={firstColor?.image_url || '/images/IMG-20261031-WA0060.jpg'}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <span className="font-bold text-stone-900 block line-clamp-1">
                              {p.name}
                            </span>
                            <span className="text-[11px] text-stone-400">
                              {p.colors?.length || 0} ألوان مختلفة
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Base Price */}
                      <td className="py-3.5 font-bold text-stone-900">
                        {formatPrice(p.base_price)}
                      </td>

                      {/* Colors dots */}
                      <td className="py-3.5">
                        <div className="flex items-center gap-1.5 flex-wrap max-w-xs">
                          {p.colors?.map((c) => (
                            <span
                              key={c.color_name}
                              className="w-4 h-4 rounded-full border border-stone-300 inline-block shadow-2xs"
                              style={{ backgroundColor: c.hex_code }}
                              title={c.color_name}
                            />
                          ))}
                        </div>
                      </td>

                      {/* Tiered pricing info */}
                      <td className="py-3.5">
                        {p.has_tiered_pricing ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            <Layers className="w-3 h-3" />
                            <span>{p.price_tiers?.length || 0} شرائح</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-stone-400">سعر موحد</span>
                        )}
                      </td>

                      {/* Stock status */}
                      <td className="py-3.5">
                        {p.stock_status === 'available' ? (
                          <span className="text-emerald-700 font-bold text-[11px]">متوفر</span>
                        ) : (
                          <span className="text-red-600 font-bold text-[11px]">نفد المخزون</span>
                        )}
                      </td>

                      {/* Active toggle */}
                      <td className="py-3.5">
                        <button
                          onClick={() => handleToggleActive(p)}
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            p.is_active
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-stone-200 text-stone-600'
                          }`}
                        >
                          {p.is_active ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          <span>{p.is_active ? 'نشط' : 'معطل'}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 pl-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <Link
                            href={`/products/${p.id}`}
                            target="_blank"
                            className="p-1.5 text-stone-400 hover:text-stone-800 rounded-lg hover:bg-stone-100"
                            title="معاينة في المتجر"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>

                          <Link
                            href={`/admin/products/${p.id}`}
                            className="p-1.5 text-blue-600 hover:text-blue-800 rounded-lg hover:bg-blue-50"
                            title="تعديل المنتج"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>

                          <button
                            onClick={() => handleDelete(p.id, p.name)}
                            disabled={isDeletingId === p.id}
                            className="p-1.5 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 disabled:opacity-50"
                            title="حذف المنتج"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
