'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ShoppingBag,
  Search,
  Eye,
  CheckCircle,
  Truck,
  XCircle,
  Phone,
  X,
  Printer,
  RefreshCw,
  Clock,
} from 'lucide-react';
import { getOrders, updateOrderStatus } from '@/lib/data-service';
import { Order, OrderStatus } from '@/types';
import { formatPrice } from '@/lib/pricing';

function OrdersContent() {
  const searchParams = useSearchParams();
  const initialViewNumber = searchParams.get('view');

  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const data = await getOrders();
      setOrders(data);
      if (initialViewNumber) {
        const found = data.find((o) => o.order_number === initialViewNumber);
        if (found) setActiveOrder(found);
      }
    } catch (e) {
      console.error('Failed to load orders', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [initialViewNumber]);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    await updateOrderStatus(orderId, newStatus);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    if (activeOrder && activeOrder.id === orderId) {
      setActiveOrder({ ...activeOrder, status: newStatus });
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesStatus =
      selectedStatus === 'all' || o.status === selectedStatus;
    const matchesSearch =
      search.trim() === '' ||
      o.order_number.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_phone.includes(search);
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'new':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1 w-fit">
            <Clock className="w-3 h-3" />
            <span>طلب جديد</span>
          </span>
        );
      case 'confirmed':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1 w-fit">
            <CheckCircle className="w-3 h-3" />
            <span>مؤكد هاتفياً</span>
          </span>
        );
      case 'shipped':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1 w-fit">
            <Truck className="w-3 h-3" />
            <span>قيد الشحن والتوصيل</span>
          </span>
        );
      case 'delivered':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1 w-fit">
            <CheckCircle className="w-3 h-3" />
            <span>تم التسليم بنجاح</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-stone-200 text-stone-600 flex items-center gap-1 w-fit">
            <XCircle className="w-3 h-3" />
            <span>ملغى</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">إدارة الطلبات والزبائن</h1>
          <p className="text-xs text-stone-500 mt-1">
            متابعة الشحنات، تغيير الحالات، والتواصل مع الزبائن للتأكيد
          </p>
        </div>

        <button
          onClick={loadOrders}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 text-xs font-bold hover:bg-stone-50 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>تحديث الطلبات</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-card flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="ابحث برقم الطلب، اسم الزبون، أو الهاتف..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pr-10 pl-4 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/40"
          />
          <Search className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
        </div>

        {/* Status filters */}
        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {[
            { id: 'all', label: 'الكل' },
            { id: 'new', label: 'جديد' },
            { id: 'confirmed', label: 'مؤكد' },
            { id: 'shipped', label: 'قيد الشحن' },
            { id: 'delivered', label: 'مكتمل' },
            { id: 'cancelled', label: 'ملغى' },
          ].map((st) => (
            <button
              key={st.id}
              onClick={() => setSelectedStatus(st.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                selectedStatus === st.id
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-card overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center space-y-2">
            <RefreshCw className="w-6 h-6 text-brand-gold animate-spin mx-auto" />
            <p className="text-xs text-stone-500">جاري تحميل الطلبيات...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-20 text-center max-w-sm mx-auto space-y-3">
            <ShoppingBag className="w-10 h-10 text-stone-300 mx-auto" />
            <h3 className="text-sm font-bold text-stone-800">لا توجد طلبات مطابقة</h3>
            <p className="text-xs text-stone-500">
              لم نجد أي طلبات تتوافق مع عوامل التصفية الحالية.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-stone-50 border-b border-stone-200 text-stone-500">
                <tr>
                  <th className="py-3.5 pr-4">رقم الطلب</th>
                  <th className="py-3.5">الزبون</th>
                  <th className="py-3.5">الولاية والعنوان</th>
                  <th className="py-3.5">التوصيل</th>
                  <th className="py-3.5">المجموع الإجمالي</th>
                  <th className="py-3.5">الحالة</th>
                  <th className="py-3.5">التاريخ</th>
                  <th className="py-3.5 pl-4 text-center">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-stone-50/70 transition-colors">
                    <td className="py-3.5 pr-4 font-mono font-bold text-stone-900">
                      {ord.order_number}
                    </td>
                    <td className="py-3.5">
                      <div className="font-bold text-stone-900">{ord.customer_name}</div>
                      <div className="text-[11px] text-stone-500 font-mono" dir="ltr">
                        {ord.customer_phone}
                      </div>
                    </td>
                    <td className="py-3.5 text-stone-600">
                      <div>{ord.wilaya_name || `ولاية ${ord.wilaya_id}`}</div>
                      <div className="text-[11px] text-stone-400">{ord.commune}</div>
                    </td>
                    <td className="py-3.5">
                      <span className="text-[11px] font-medium text-stone-600">
                        {ord.delivery_type === 'home' ? 'توصيل للمنزل' : 'استلام من المكتب'}
                      </span>
                    </td>
                    <td className="py-3.5 font-extrabold text-brand-emerald">
                      {formatPrice(ord.total_amount)}
                    </td>
                    <td className="py-3.5">{getStatusBadge(ord.status)}</td>
                    <td className="py-3.5 text-stone-400 text-[11px]">
                      {ord.created_at
                        ? new Date(ord.created_at).toLocaleDateString('en-GB')
                        : ''}
                    </td>
                    <td className="py-3.5 pl-4 text-center">
                      <button
                        onClick={() => setActiveOrder(ord)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-brand-gold hover:text-white text-stone-700 text-xs font-bold transition-all"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>معاينة</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Details Modal / Drawer */}
      {activeOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden space-y-6 p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div>
                <span className="text-xs text-stone-400 block">تفاصيل الطلب رقم</span>
                <h3 className="text-xl font-black text-stone-900 font-mono">
                  {activeOrder.order_number}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 transition-colors"
                  title="طباعة"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveOrder(null)}
                  className="p-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quick Status Updater Buttons */}
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2">
              <span className="block text-xs font-bold text-stone-700">
                تحديث حالة الطلب السريع:
              </span>
              <div className="flex flex-wrap gap-2">
                {(['new', 'confirmed', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(activeOrder.id!, st)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        activeOrder.status === st
                          ? 'bg-stone-900 text-white shadow-sm ring-2 ring-stone-900 ring-offset-1'
                          : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {st === 'new' && 'طلب جديد'}
                      {st === 'confirmed' && 'تأكيد الطلب'}
                      {st === 'shipped' && 'تم الشحن'}
                      {st === 'delivered' && 'تم التسليم'}
                      {st === 'cancelled' && 'إلغاء الطلب'}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Customer Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2 p-4 rounded-2xl bg-stone-50/70 border border-stone-100">
                <span className="font-bold text-stone-900 block border-b border-stone-200/60 pb-1">
                  معلومات الزبون
                </span>
                <div>الاسم: <strong>{activeOrder.customer_name}</strong></div>
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-stone-400" />
                  <a
                    href={`tel:${activeOrder.customer_phone}`}
                    className="font-mono font-bold text-brand-gold-dark hover:underline"
                    dir="ltr"
                  >
                    {activeOrder.customer_phone}
                  </a>
                </div>
                <div>
                  التاريخ:{' '}
                  {activeOrder.created_at
                    ? new Date(activeOrder.created_at).toLocaleDateString('en-GB')
                    : ''}
                </div>
              </div>

              <div className="space-y-2 p-4 rounded-2xl bg-stone-50/70 border border-stone-100">
                <span className="font-bold text-stone-900 block border-b border-stone-200/60 pb-1">
                  عنوان ونوع التوصيل
                </span>
                <div>
                  الولاية:{' '}
                  <strong>
                    {activeOrder.wilaya_name || `ولاية ${activeOrder.wilaya_id}`}
                  </strong>
                </div>
                <div>البلدية: {activeOrder.commune}</div>
                <div>
                  طريقة الاستلام:{' '}
                  <span className="font-bold text-stone-800">
                    {activeOrder.delivery_type === 'home'
                      ? 'توصيل للمنزل'
                      : 'استلام من المكتب (Stop Desk)'}
                  </span>
                </div>
              </div>
            </div>

            {/* Items List */}
            <div>
              <h4 className="text-xs font-bold text-stone-900 mb-2">العناصر المطلوبة:</h4>
              <div className="border border-stone-200 rounded-2xl divide-y divide-stone-100 overflow-hidden">
                {activeOrder.items?.map((item, idx) => (
                  <div key={idx} className="p-3.5 flex items-center justify-between text-xs">
                    <div>
                      <h5 className="font-bold text-stone-900">{item.product_name}</h5>
                      <span className="text-[11px] text-stone-500">
                        اللون: {item.selected_color_name} • الكمية: {item.quantity} × {formatPrice(item.applied_unit_price)}
                      </span>
                    </div>
                    <span className="font-extrabold text-stone-900">
                      {formatPrice(item.line_total)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs space-y-2">
              <div className="flex justify-between text-stone-600">
                <span>المجموع الفرعي للمنتجات:</span>
                <span className="font-bold">{formatPrice(activeOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>تكلفة الشحن والتوصيل:</span>
                <span className="font-bold">{formatPrice(activeOrder.shipping_cost)}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-brand-emerald pt-2 border-t border-stone-200">
                <span>المجموع الكلي للدفع عند الاستلام:</span>
                <span className="text-lg">{formatPrice(activeOrder.total_amount)}</span>
              </div>
            </div>

            {activeOrder.notes && (
              <div className="p-3 rounded-xl bg-amber-50 text-amber-900 text-xs">
                <strong>ملاحظات العميل:</strong> {activeOrder.notes}
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center">
          <RefreshCw className="w-6 h-6 text-brand-gold animate-spin mx-auto" />
          <p className="text-xs text-stone-500 mt-2">جاري تحميل لوحة الطلبات...</p>
        </div>
      }
    >
      <OrdersContent />
    </Suspense>
  );
}
