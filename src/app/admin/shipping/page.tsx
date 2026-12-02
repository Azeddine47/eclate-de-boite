'use client';

import React, { useEffect, useState } from 'react';
import {
  Truck,
  Building2,
  Search,
  Save,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Edit,
  SlidersHorizontal,
} from 'lucide-react';
import { getWilayas, updateWilaya } from '@/lib/data-service';
import { WilayaShipping } from '@/types';
import { formatPrice } from '@/lib/pricing';

export default function AdminShippingPage() {
  const [wilayas, setWilayas] = useState<WilayaShipping[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editHomePrice, setEditHomePrice] = useState<number>(0);
  const [editDeskPrice, setEditDeskPrice] = useState<number>(0);
  const [editActive, setEditActive] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadWilayas = async () => {
    setIsLoading(true);
    try {
      const data = await getWilayas();
      setWilayas(data);
    } catch (e) {
      console.error('Failed to load wilayas', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadWilayas();
  }, []);

  const handleStartEdit = (w: WilayaShipping) => {
    setEditingId(w.id);
    setEditHomePrice(w.home_delivery_price);
    setEditDeskPrice(w.desk_delivery_price);
    setEditActive(w.is_active);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleSaveWilaya = async (id: number) => {
    setIsSaving(true);
    try {
      const updated = await updateWilaya(
        id,
        Number(editHomePrice),
        Number(editDeskPrice),
        editActive
      );
      setWilayas((prev) => prev.map((w) => (w.id === id ? updated : w)));
      setEditingId(null);
    } catch (e) {
      console.error('Failed to update wilaya', e);
    } finally {
      setIsSaving(false);
    }
  };

  const filteredWilayas = wilayas.filter((w) => {
    if (!search.trim()) return true;
    const term = search.trim().toLowerCase();
    return (
      w.name_ar.includes(term) ||
      String(w.id) === term ||
      String(w.id).startsWith(term)
    );
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            إدارة أسعار التوصيل (الولايات الـ 58)
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            تعديل تكاليف الشحن للمنزل أو لمكتب Stop Desk وتفعيل أو تعطيل التوصيل للولايات
          </p>
        </div>

        <button
          onClick={loadWilayas}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 text-xs font-bold hover:bg-stone-50 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>تحديث الأسعار</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-card flex items-center justify-between">
        <div className="relative w-full max-w-sm">
          <input
            type="text"
            placeholder="ابحث برقم الولاية (1-58) أو اسمها (مثلاً: وهران، سطيف)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pr-10 pl-4 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/40"
          />
          <Search className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
        </div>

        <span className="text-xs text-stone-500 font-medium">
          {filteredWilayas.length} ولاية معروضة
        </span>
      </div>

      {/* Wilayas Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-card overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center space-y-2">
            <RefreshCw className="w-6 h-6 text-brand-gold animate-spin mx-auto" />
            <p className="text-xs text-stone-500">جاري تحميل قائمة الولايات...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-medium">
                <tr>
                  <th className="py-3.5 pr-4">الرقم</th>
                  <th className="py-3.5">اسم الولاية</th>
                  <th className="py-3.5">سعر التوصيل للمنزل (دج)</th>
                  <th className="py-3.5">سعر التوصيل للمكتب (Stop Desk)</th>
                  <th className="py-3.5">حالة التوصيل</th>
                  <th className="py-3.5 pl-4 text-center">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredWilayas.map((w) => {
                  const isEditing = editingId === w.id;
                  return (
                    <tr
                      key={w.id}
                      className={`transition-colors ${
                        isEditing ? 'bg-brand-gold/10' : 'hover:bg-stone-50/70'
                      }`}
                    >
                      {/* ID */}
                      <td className="py-3.5 pr-4 font-mono font-bold text-stone-500">
                        {String(w.id).padStart(2, '0')}
                      </td>

                      {/* Name */}
                      <td className="py-3.5 font-bold text-stone-900">
                        {w.name_ar}
                      </td>

                      {/* Home price */}
                      <td className="py-3.5">
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={0}
                              value={editHomePrice}
                              onChange={(e) => setEditHomePrice(Number(e.target.value))}
                              className="w-24 px-2 py-1 text-xs rounded-lg border border-stone-300 font-bold bg-white text-stone-900"
                            />
                            <span className="text-[11px] text-stone-500">دج</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 font-bold text-stone-800">
                            <Truck className="w-3.5 h-3.5 text-stone-400" />
                            <span>{formatPrice(w.home_delivery_price)}</span>
                          </div>
                        )}
                      </td>

                      {/* Desk price */}
                      <td className="py-3.5">
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={0}
                              value={editDeskPrice}
                              onChange={(e) => setEditDeskPrice(Number(e.target.value))}
                              className="w-24 px-2 py-1 text-xs rounded-lg border border-stone-300 font-bold bg-white text-stone-900"
                            />
                            <span className="text-[11px] text-stone-500">دج</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 font-bold text-stone-600">
                            <Building2 className="w-3.5 h-3.5 text-stone-400" />
                            <span>{formatPrice(w.desk_delivery_price)}</span>
                          </div>
                        )}
                      </td>

                      {/* Active toggle */}
                      <td className="py-3.5">
                        {isEditing ? (
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editActive}
                              onChange={(e) => setEditActive(e.target.checked)}
                              className="w-4 h-4 rounded text-brand-gold"
                            />
                            <span className="text-xs font-bold text-stone-700">نشط</span>
                          </label>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                              w.is_active
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-stone-200 text-stone-600'
                            }`}
                          >
                            {w.is_active ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <XCircle className="w-3 h-3" />
                            )}
                            <span>{w.is_active ? 'متاح للشحن' : 'معطل مؤقتاً'}</span>
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 pl-4 text-center">
                        {isEditing ? (
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleSaveWilaya(w.id)}
                              disabled={isSaving}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-brand-gold text-white font-bold text-xs hover:bg-brand-gold-dark"
                            >
                              <Save className="w-3 h-3" />
                              <span>حفظ</span>
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="px-2 py-1 rounded-lg border border-stone-200 text-stone-600 text-xs font-bold hover:bg-stone-100"
                            >
                              إلغاء
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleStartEdit(w)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition-colors"
                          >
                            <Edit className="w-3 h-3" />
                            <span>تعديل السعر</span>
                          </button>
                        )}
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
