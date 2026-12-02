'use client';

import React, { useEffect, useState } from 'react';
import {
  Layers,
  Plus,
  Trash2,
  Edit,
  Save,
  X,
  RefreshCw,
  Image as ImageIcon,
  Upload,
} from 'lucide-react';
import { getCategories, saveCategory, deleteCategory, uploadImage } from '@/lib/data-service';
import { Category } from '@/types';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isUploadingImg, setIsUploadingImg] = useState<boolean>(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (e) {
      console.error('Failed to load categories', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStartAdd = () => {
    setEditingCategory({
      name: '',
      slug: '',
      image_url: '/images/IMG-20261031-WA0060.jpg',
    });
  };

  const handleStartEdit = (cat: Category) => {
    setEditingCategory(cat);
  };

  const handleCancel = () => {
    setEditingCategory(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory?.name?.trim()) return;

    setIsSubmitting(true);
    try {
      const saved = await saveCategory(editingCategory);
      setCategories((prev) => {
        const idx = prev.findIndex((c) => c.id === saved.id);
        if (idx > -1) {
          const updated = [...prev];
          updated[idx] = saved;
          return updated;
        }
        return [saved, ...prev];
      });
      setEditingCategory(null);
    } catch (e) {
      console.error('Failed to save category', e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`هل أنت متأكد من حذف التصنيف: "${name}"؟`)) {
      await deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            إدارة تصنيفات وأقسام المتجر
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            تنظيم مستلزمات العلب، الأطقم، الحوامل والأكياس
          </p>
        </div>

        <button
          onClick={handleStartAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-gold hover:bg-brand-gold-dark text-white text-xs font-bold shadow-sm transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة تصنيف جديد</span>
        </button>
      </div>

      {/* Add / Edit Form Modal / Box */}
      {editingCategory && (
        <form
          onSubmit={handleSave}
          className="bg-white p-6 rounded-3xl border border-brand-gold/40 shadow-card space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <h3 className="text-sm font-bold text-stone-900">
              {editingCategory.id ? 'تعديل التصنيف' : 'إضافة تصنيف جديد'}
            </h3>
            <button
              type="button"
              onClick={handleCancel}
              className="p-1 rounded-lg hover:bg-stone-100 text-stone-400 hover:text-stone-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                اسم التصنيف بالعربية:
              </label>
              <input
                type="text"
                required
                value={editingCategory.name || ''}
                onChange={(e) =>
                  setEditingCategory({
                    ...editingCategory,
                    name: e.target.value,
                    slug:
                      editingCategory.slug ||
                      e.target.value.toLowerCase().replace(/\s+/g, '-'),
                  })
                }
                placeholder="مثال: علب أطقم كلاسيكية"
                className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-gold/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                الاسم اللطيف (Slug للرابط):
              </label>
              <input
                type="text"
                required
                dir="ltr"
                value={editingCategory.slug || ''}
                onChange={(e) =>
                  setEditingCategory({ ...editingCategory, slug: e.target.value })
                }
                placeholder="classic-set-boxes"
                className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-gold/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                مسار أو رابط صورة التصنيف:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  dir="ltr"
                  value={editingCategory.image_url || ''}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      image_url: e.target.value,
                    })
                  }
                  placeholder="/images/IMG-20261031-WA0060.jpg"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-gold/40 text-left"
                />
                <label
                  className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-stone-300 bg-stone-50 hover:bg-stone-100 text-stone-700 text-xs font-bold cursor-pointer shrink-0 transition-colors ${
                    isUploadingImg ? 'opacity-50 pointer-events-none' : ''
                  }`}
                >
                  {isUploadingImg ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-brand-gold" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-brand-gold-dark" />
                  )}
                  <span>رفع</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setIsUploadingImg(true);
                      try {
                        const url = await uploadImage(file, 'categories');
                        setEditingCategory((prev) => (prev ? { ...prev, image_url: url } : null));
                      } catch (err) {
                        alert((err as Error).message || 'فشل رفع الصورة');
                      } finally {
                        setIsUploadingImg(false);
                        e.target.value = '';
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-bold text-stone-600 hover:bg-stone-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-brand-gold text-white text-xs font-bold hover:bg-brand-gold-dark shadow-sm disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'جاري الحفظ...' : 'حفظ'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Categories Grid */}
      {isLoading ? (
        <div className="py-20 text-center space-y-2">
          <RefreshCw className="w-6 h-6 text-brand-gold animate-spin mx-auto" />
          <p className="text-xs text-stone-500">جاري تحميل التصنيفات...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-stone-200 shadow-card overflow-hidden flex flex-col justify-between"
            >
              <div className="aspect-video bg-stone-100 overflow-hidden relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-stone-900">{cat.name}</h3>
                  <span className="text-[11px] text-stone-400 font-mono block mt-0.5">
                    /{cat.slug}
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-end gap-2">
                  <button
                    onClick={() => handleStartEdit(cat)}
                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg text-xs font-bold flex items-center gap-1"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>تعديل</span>
                  </button>

                  <button
                    onClick={() => handleDelete(cat.id, cat.name)}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg text-xs font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
