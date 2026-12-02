'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Save,
  ArrowRight,
  Plus,
  Trash2,
  Layers,
  Palette,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { Product, Category, ProductColor, PriceTier } from '@/types';
import { getCategories, saveProduct, uploadImage } from '@/lib/data-service';

interface ProductFormProps {
  initialProduct?: Product | null;
  isEditing?: boolean;
}

export default function ProductForm({ initialProduct, isEditing = false }: ProductFormProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCats, setIsLoadingCats] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingColorIdx, setUploadingColorIdx] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // حالة حقول المنتج
  const [name, setName] = useState(initialProduct?.name || '');
  const [categoryId, setCategoryId] = useState(initialProduct?.category_id || '');
  const [description, setDescription] = useState(initialProduct?.description || '');
  const [basePrice, setBasePrice] = useState<number>(initialProduct?.base_price || 500);
  const [hasTieredPricing, setHasTieredPricing] = useState<boolean>(
    initialProduct?.has_tiered_pricing || false
  );
  const [stockStatus, setStockStatus] = useState<'available' | 'out_of_stock'>(
    initialProduct?.stock_status || 'available'
  );
  const [isActive, setIsActive] = useState<boolean>(
    initialProduct?.is_active ?? true
  );

  // إدارة الألوان
  const [colors, setColors] = useState<ProductColor[]>(
    initialProduct?.colors && initialProduct.colors.length > 0
      ? initialProduct.colors
      : [
          {
            color_name: 'أخضر زمردي',
            hex_code: '#0F382A',
            image_url: '/images/IMG-20261031-WA0060.jpg',
            is_available: true,
          },
        ]
  );

  // إدارة شرائح الأسعار
  const [priceTiers, setPriceTiers] = useState<PriceTier[]>(
    initialProduct?.price_tiers && initialProduct.price_tiers.length > 0
      ? initialProduct.price_tiers
      : [
          { min_quantity: 10, unit_price: 420 },
          { min_quantity: 50, unit_price: 350 },
        ]
  );

  useEffect(() => {
    async function loadCats() {
      setIsLoadingCats(true);
      try {
        const cats = await getCategories();
        setCategories(cats);
        if (!categoryId && cats.length > 0) {
          setCategoryId(cats[0].id);
        }
      } catch (e) {
        console.error('Failed to load categories', e);
      } finally {
        setIsLoadingCats(false);
      }
    }
    loadCats();
  }, [categoryId]);

  // إدارة الألوان
  const handleAddColor = () => {
    setColors([
      ...colors,
      {
        color_name: 'لون جديد',
        hex_code: '#B89B5E',
        image_url: '/images/IMG-20261031-WA0060.jpg',
        is_available: true,
      },
    ]);
  };

  const handleUpdateColor = (index: number, field: keyof ProductColor, val: unknown) => {
    const updated = [...colors];
    updated[index] = { ...updated[index], [field]: val };
    setColors(updated);
  };

  const handleRemoveColor = (index: number) => {
    if (colors.length <= 1) {
      alert('يجب الإبقاء على لون واحد على الأقل للمنتج');
      return;
    }
    setColors(colors.filter((_, idx) => idx !== index));
  };

  const handleColorImageUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingColorIdx(index);
    setErrorMsg(null);
    try {
      const url = await uploadImage(file, 'products');
      handleUpdateColor(index, 'image_url', url);
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMsg(error?.message || 'فشل رفع صورة اللون');
    } finally {
      setUploadingColorIdx(null);
      e.target.value = '';
    }
  };

  // إدارة شرائح الأسعار
  const handleAddTier = () => {
    const lastTier = priceTiers[priceTiers.length - 1];
    const newMin = lastTier ? lastTier.min_quantity + 20 : 10;
    const newPrice = lastTier ? Math.max(50, lastTier.unit_price - 50) : Math.max(50, basePrice - 50);

    setPriceTiers([...priceTiers, { min_quantity: newMin, unit_price: newPrice }]);
  };

  const handleUpdateTier = (index: number, field: keyof PriceTier, val: number) => {
    const updated = [...priceTiers];
    updated[index] = { ...updated[index], [field]: Number(val) };
    setPriceTiers(updated);
  };

  const handleRemoveTier = (index: number) => {
    setPriceTiers(priceTiers.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('اسم المنتج مطلوب');
      return;
    }
    if (basePrice <= 0) {
      setErrorMsg('السعر الأساسي يجب أن يكون أكبر من 0');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const productPayload: Partial<Product> = {
        ...(initialProduct?.id ? { id: initialProduct.id } : {}),
        name: name.trim(),
        category_id: categoryId,
        description: description.trim(),
        base_price: Number(basePrice),
        has_tiered_pricing: hasTieredPricing,
        stock_status: stockStatus,
        is_active: isActive,
        colors,
        price_tiers: hasTieredPricing ? priceTiers : [],
      };

      await saveProduct(productPayload);
      router.push('/admin/products');
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMsg(error?.message || 'فشل في حفظ المنتج');
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 1. Basic Information */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-card space-y-5">
        <h2 className="text-base font-bold text-stone-900 border-b border-stone-100 pb-3 flex items-center gap-2">
          <span>المعلومات الأساسية للمنتج</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Name */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              اسم المنتج <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: علبة خاتم مخملية ملكية مثمنة"
              className="w-full px-4 py-2.5 text-xs rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              التصنيف <span className="text-red-500">*</span>
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={isLoadingCats}
              className="w-full px-4 py-2.5 text-xs rounded-xl border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/40"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Base Price */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              السعر الأساسي للوحدة (بالدينار الجزائري دج) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min={1}
              required
              value={basePrice}
              onChange={(e) => setBasePrice(Number(e.target.value))}
              className="w-full px-4 py-2.5 text-xs rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-gold/40"
            />
          </div>

          {/* Description */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              وصف المنتج وتفاصيل الخامة
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="وصف تفصيلي للخامات، القياسات، وطرق الاستخدام..."
              className="w-full px-4 py-2.5 text-xs rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-gold/40"
            />
          </div>

          {/* Stock & Active toggles */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5">
              حالة المخزون
            </label>
            <select
              value={stockStatus}
              onChange={(e) => setStockStatus(e.target.value as 'available' | 'out_of_stock')}
              className="w-full px-4 py-2.5 text-xs rounded-xl border border-stone-200 bg-white focus:outline-none"
            >
              <option value="available">متوفر للطلب الفوري</option>
              <option value="out_of_stock">نفد المخزون</option>
            </select>
          </div>

          <div className="flex items-center gap-3 pt-6">
            <input
              type="checkbox"
              id="is_active"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 rounded text-brand-gold focus:ring-brand-gold"
            />
            <label htmlFor="is_active" className="text-xs font-bold text-stone-800 cursor-pointer">
              تفعيل ظهور المنتج في المتجر
            </label>
          </div>
        </div>
      </div>

      {/* 2. Color Variants Manager */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-card space-y-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-brand-gold" />
            <div>
              <h2 className="text-base font-bold text-stone-900">ألوان المنتج وصورها</h2>
              <p className="text-[11px] text-stone-500">
                يمكنك إضافة عدة ألوان مع كود اللون وصورته الخاصة
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddColor}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة لون</span>
          </button>
        </div>

        <div className="space-y-4">
          {colors.map((c, index) => (
            <div
              key={index}
              className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex flex-col md:flex-row items-start md:items-center gap-4 justify-between"
            >
              {/* Color Name */}
              <div className="w-full md:w-1/4">
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  اسم اللون:
                </label>
                <input
                  type="text"
                  required
                  value={c.color_name}
                  onChange={(e) => handleUpdateColor(index, 'color_name', e.target.value)}
                  placeholder="مثال: عنابي ملكي"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white focus:outline-none"
                />
              </div>

              {/* Hex Code + Color Picker */}
              <div className="w-full md:w-1/4">
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  كود اللون:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={c.hex_code}
                    onChange={(e) => handleUpdateColor(index, 'hex_code', e.target.value)}
                    className="w-9 h-9 rounded-lg border border-stone-300 p-0.5 cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={c.hex_code}
                    onChange={(e) => handleUpdateColor(index, 'hex_code', e.target.value)}
                    className="w-full px-2 py-2 text-xs rounded-xl border border-stone-200 bg-white font-mono"
                  />
                </div>
              </div>

              {/* Image URL & Thumbnail */}
              <div className="w-full md:w-2/5">
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  مسار أو رابط صورة المنتج بهذا اللون:
                </label>
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-lg overflow-hidden border border-stone-200 bg-stone-200 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.image_url}
                      alt={c.color_name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/images/IMG-20261031-WA0060.jpg';
                      }}
                    />
                  </div>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={c.image_url}
                    onChange={(e) => handleUpdateColor(index, 'image_url', e.target.value)}
                    placeholder="/images/IMG-20261031-WA0060.jpg"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white focus:outline-none text-left"
                  />
                  <label
                    className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-stone-700 text-[11px] font-bold cursor-pointer shrink-0 transition-colors ${
                      uploadingColorIdx === index ? 'opacity-50 pointer-events-none' : ''
                    }`}
                    title="رفع صورة من جهازك"
                  >
                    {uploadingColorIdx === index ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-brand-gold" />
                    ) : (
                      <Upload className="w-3.5 h-3.5 text-brand-gold-dark" />
                    )}
                    <span className="hidden sm:inline">رفع</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleColorImageUpload(index, e)}
                    />
                  </label>
                </div>
              </div>

              {/* Delete Button */}
              <button
                type="button"
                onClick={() => handleRemoveColor(index)}
                className="p-2 text-stone-400 hover:text-red-600 rounded-lg transition-colors self-end md:self-center"
                title="حذف هذا اللون"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Tiered Pricing Manager */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-card space-y-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-brand-gold" />
            <div>
              <h2 className="text-base font-bold text-stone-900">تدرج الأسعار (خصومات الجملة)</h2>
              <p className="text-[11px] text-stone-500">
                تفعيل شرائح أسعار مخفضة للكميات الكبيرة
              </p>
            </div>
          </div>

          {/* Toggle Switch */}
          <label className="flex items-center gap-2 cursor-pointer">
            <span className="text-xs font-bold text-stone-700">تفعيل تدرج الأسعار:</span>
            <input
              type="checkbox"
              checked={hasTieredPricing}
              onChange={(e) => setHasTieredPricing(e.target.checked)}
              className="w-5 h-5 rounded text-brand-gold focus:ring-brand-gold cursor-pointer"
            />
          </label>
        </div>

        {hasTieredPricing ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-stone-500">
                حدد الحد الأدنى للكمية وسعر الوحدة المطبق لكل شريحة:
              </span>
              <button
                type="button"
                onClick={handleAddTier}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة شريحة</span>
              </button>
            </div>

            <div className="divide-y divide-stone-100 border border-stone-200 rounded-2xl overflow-hidden">
              {priceTiers.map((tier, index) => {
                const discount = Math.round(((basePrice - tier.unit_price) / basePrice) * 100);
                return (
                  <div
                    key={index}
                    className="p-4 bg-stone-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-brand-gold/20 text-brand-gold-dark text-xs font-bold flex items-center justify-center">
                        {index + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-stone-600 font-bold">الكمية تبدأ من:</span>
                        <input
                          type="number"
                          min={2}
                          value={tier.min_quantity}
                          onChange={(e) => handleUpdateTier(index, 'min_quantity', Number(e.target.value))}
                          className="w-20 px-2 py-1.5 text-xs text-center rounded-lg border border-stone-300 bg-white font-bold"
                        />
                        <span className="text-xs text-stone-500">قطعة</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-stone-600 font-bold">سعر القطعة:</span>
                        <input
                          type="number"
                          min={1}
                          value={tier.unit_price}
                          onChange={(e) => handleUpdateTier(index, 'unit_price', Number(e.target.value))}
                          className="w-24 px-2 py-1.5 text-xs text-center rounded-lg border border-stone-300 bg-white font-bold text-brand-emerald"
                        />
                        <span className="text-xs text-stone-500">دج</span>
                      </div>

                      {discount > 0 && (
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          خصم {discount}%
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemoveTier(index)}
                        className="p-1.5 text-stone-400 hover:text-red-600 transition-colors"
                        title="حذف هذه الشريحة"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="text-xs text-stone-400 italic">
            تدرج الأسعار معطل لهذا المنتج. سيتم بيع كافة الكميات بالسعر الأساسي ({basePrice} دج).
          </p>
        )}
      </div>

      {/* Save Button */}
      <div className="flex items-center justify-end gap-3 pt-4">
        <button
          type="button"
          onClick={() => router.push('/admin/products')}
          className="px-6 py-3 rounded-xl border border-stone-300 text-stone-700 text-xs font-bold hover:bg-stone-50 transition-colors"
        >
          إلغاء
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-brand-gold hover:bg-brand-gold-dark text-white text-xs font-bold shadow-md transition-all disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>جاري الحفظ...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>{isEditing ? 'حفظ التعديلات' : 'نشر المنتج في المتجر'}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
