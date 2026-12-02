'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Package,
  TrendingUp,
  Clock,
  ArrowLeft,
  PlusCircle,
  Truck,
  Layers,
  RefreshCw,
  ExternalLink,
  PhoneCall,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Calendar,
  Download,
  Eye,
  X,
  ChevronDown,
  Sparkles,
  Printer,
  Check,
  Building2,
  Home,
  Tag,
} from 'lucide-react';
import { getOrders, getAllProductsAdmin, updateOrderStatus } from '@/lib/data-service';
import { Order, Product, OrderStatus } from '@/types';
import { formatPrice } from '@/lib/pricing';

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // تحميل البيانات
  const loadData = async (showRefreshState = false) => {
    if (showRefreshState) setIsRefreshing(true);
    try {
      const [ordersData, prodsData] = await Promise.all([
        getOrders(),
        getAllProductsAdmin(),
      ]);
      setOrders(ordersData);
      setProducts(prodsData);
    } catch (e) {
      console.error('Failed to load dashboard data', e);
    } finally {
      setIsLoading(false);
      if (showRefreshState) {
        setTimeout(() => setIsRefreshing(false), 400);
      }
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // تحديث حالة الطلب السريع من الجدول مباشرة
  const handleStatusChange = async (orderId: string | undefined, newStatus: OrderStatus) => {
    if (!orderId) return;
    setUpdatingId(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? { ...ord, status: newStatus } : ord))
      );
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
      setFeedbackMessage(`تم تحديث حالة الطلب بنجاح إلى: ${getStatusLabel(newStatus)}`);
      setTimeout(() => setFeedbackMessage(null), 3500);
    } catch (err) {
      console.error('Failed to update status', err);
    } finally {
      setUpdatingId(null);
    }
  };

  // تصدير الطلبات كملف CSV
  const handleExportCSV = () => {
    if (orders.length === 0) return;
    const headers = [
      'رقم الطلب',
      'الزبون',
      'الهاتف',
      'الولاية',
      'البلدية',
      'نوع التوصيل',
      'المجموع الكلي (دج)',
      'الحالة',
      'تاريخ الطلب',
    ];

    const rows = orders.map((o) => [
      o.order_number,
      `"${o.customer_name.replace(/"/g, '""')}"`,
      `"${o.customer_phone}"`,
      `"${o.wilaya_name || o.wilaya_id}"`,
      `"${o.commune.replace(/"/g, '""')}"`,
      o.delivery_type === 'home' ? 'للمنزل' : 'مكتب Stop Desk',
      o.total_amount,
      getStatusLabel(o.status),
      o.created_at ? new Date(o.created_at).toLocaleDateString('en-GB') : '-',
    ]);

    const csvContent =
      '\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `طلبيات_مجوهرات_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // حساب المؤشرات والتحليلات
  const newOrders = useMemo(() => orders.filter((o) => o.status === 'new'), [orders]);
  const newOrdersCount = newOrders.length;
  const totalOrdersCount = orders.length;

  const validOrders = useMemo(() => orders.filter((o) => o.status !== 'cancelled'), [orders]);
  const totalRevenue = useMemo(
    () => validOrders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0),
    [validOrders]
  );

  const averageOrderValue = useMemo(
    () => (validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0),
    [validOrders, totalRevenue]
  );

  const deliveredOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'delivered').length,
    [orders]
  );
  const deliverySuccessRate = useMemo(
    () => (totalOrdersCount > 0 ? Math.round((deliveredOrdersCount / totalOrdersCount) * 100) : 0),
    [deliveredOrdersCount, totalOrdersCount]
  );

  const activeProductsCount = products.filter((p) => p.is_active).length;
  const tieredProductsCount = products.filter((p) => p.has_tiered_pricing).length;

  // إحصائيات نوع التوصيل
  const homeDeliveries = validOrders.filter((o) => o.delivery_type === 'home').length;
  const deskDeliveries = validOrders.filter((o) => o.delivery_type === 'desk').length;
  const totalDeliveries = homeDeliveries + deskDeliveries || 1;
  const homePercent = Math.round((homeDeliveries / totalDeliveries) * 100);
  const deskPercent = 100 - homePercent;

  // إحصائيات أكثر الولايات طلباً
  const wilayaDistribution = useMemo(() => {
    const counts: Record<string, { count: number; name: string }> = {};
    validOrders.forEach((o) => {
      const name = o.wilaya_name || `ولاية ${o.wilaya_id}`;
      if (!counts[name]) counts[name] = { count: 0, name };
      counts[name].count += 1;
    });
    return Object.values(counts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  }, [validOrders]);

  // أكثر المنتجات مبيعاً من خلال عناصر الطلبات
  const bestSellers = useMemo(() => {
    const counts: Record<string, { name: string; quantity: number; revenue: number; id: string }> = {};
    validOrders.forEach((o) => {
      o.items?.forEach((item) => {
        const key = item.product_name;
        if (!counts[key]) {
          counts[key] = {
            id: item.product_id,
            name: item.product_name,
            quantity: 0,
            revenue: 0,
          };
        }
        counts[key].quantity += item.quantity;
        counts[key].revenue += item.line_total;
      });
    });
    return Object.values(counts)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 4);
  }, [validOrders]);

  // إحصائيات الأيام السبعة الأخيرة للمخطط البياني التفاعلي
  const last7DaysData = useMemo(() => {
    const days: { dateStr: string; label: string; amount: number; count: number }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const dayName =
        i === 0
          ? 'اليوم'
          : i === 1
          ? 'أمس'
          : d.toLocaleDateString('ar-DZ', { weekday: 'short' });

      // تجميع مبيعات ذلك اليوم
      const dayOrders = validOrders.filter(
        (o) => o.created_at && o.created_at.slice(0, 10) === dateStr
      );
      const amount = dayOrders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
      days.push({
        dateStr,
        label: dayName,
        amount,
        count: dayOrders.length,
      });
    }
    return days;
  }, [validOrders]);

  const maxDayAmount = useMemo(
    () => Math.max(...last7DaysData.map((d) => d.amount), 10000),
    [last7DaysData]
  );

  // تصفية الطلبات المعروضة في الجدول
  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  function getStatusLabel(status: OrderStatus): string {
    switch (status) {
      case 'new':
        return 'طلب جديد';
      case 'confirmed':
        return 'مؤكد';
      case 'shipped':
        return 'قيد التوصيل';
      case 'delivered':
        return 'مكتمل ومستلم';
      case 'cancelled':
        return 'ملغى';
      default:
        return status;
    }
  }

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'new':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            طلب جديد
          </span>
        );
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            مؤكد
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
            <Truck className="w-3 h-3 text-purple-600" />
            قيد التوصيل
          </span>
        );
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            مستلم
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-stone-200 text-stone-600">
            ملغى
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Toast Notification */}
      {feedbackMessage && (
        <div className="fixed bottom-6 left-6 z-50 bg-stone-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-brand-gold/40 flex items-center gap-3 animate-fade-in text-xs font-bold">
          <Check className="w-4 h-4 text-brand-gold" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              المتجر نشط ويستقبل الطلبات
            </span>
            <span className="text-xs text-stone-400 flex items-center gap-1 font-mono">
              <Calendar className="w-3.5 h-3.5" />
              {new Date().toLocaleDateString('en-GB')}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
            لوحة الإحصائيات المركزية
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            متابعة شاملة للمبيعات، شحن الولايات الـ 58، والطلبيات المباشرة لمستلزمات المجوهرات
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => loadData(true)}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 hover:bg-stone-50 text-stone-700 text-xs font-bold shadow-xs transition-all disabled:opacity-60"
            title="تحديث البيانات لحظياً"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-stone-500 ${isRefreshing ? 'animate-spin text-brand-gold' : ''}`} />
            <span>تحديث</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-brand-gold/60 hover:bg-stone-50 text-stone-700 text-xs font-bold shadow-xs transition-all"
            title="تصدير جدول الطلبات إلى ملف Excel/CSV"
          >
            <Download className="w-3.5 h-3.5 text-brand-gold-dark" />
            <span>تصدير CSV</span>
          </button>

          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-gold hover:bg-brand-gold-dark text-white text-xs font-bold shadow-sm transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>إضافة منتج</span>
          </Link>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-stone-900 hover:bg-black text-white text-xs font-bold shadow-sm transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5 text-brand-gold" />
            <span>المتجر الحي</span>
          </Link>
        </div>
      </div>

      {/* Urgent Pending Orders Banner */}
      {newOrdersCount > 0 && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500 text-white shrink-0 shadow-sm animate-bounce">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-stone-900 text-sm flex items-center gap-2">
                يوجد {newOrdersCount} طلبية جديدة بانتظار التأكيد الهاتفي
                <span className="px-2 py-0.5 rounded-md bg-amber-200 text-amber-900 text-[10px] font-black">
                  مهم
                </span>
              </h4>
              <p className="text-xs text-stone-600 mt-0.5">
                تأكيد الطلبيات بسرعة يرفع من نسبة الاستلام لدى الزبائن ويقلل من إلغاء الشحنات.
              </p>
            </div>
          </div>
          <button
            onClick={() => setStatusFilter('new')}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all shrink-0 shadow-sm"
          >
            عرض الطلبات الجديدة الآن
          </button>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* 1. New Orders */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-card hover:border-amber-400 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-400">الطلبات الجديدة (قيد الانتظار)</span>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-600">
              {isLoading ? '...' : newOrdersCount}
            </span>
            <span className="text-xs font-medium text-stone-400">طلب</span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
            <span>تتطلب اتصالاً هاتفياً</span>
            <button
              onClick={() => setStatusFilter('new')}
              className="text-amber-600 font-bold hover:underline"
            >
              فرز الطلبات
            </button>
          </div>
        </div>

        {/* 2. Total Revenue */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-card hover:border-emerald-400 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-400">إجمالي المبيعات المحققة</span>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-black text-brand-emerald">
              {isLoading ? '...' : formatPrice(totalRevenue)}
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
            <span>متوسط الطلب (AOV):</span>
            <span className="font-bold text-stone-800">{formatPrice(averageOrderValue)}</span>
          </div>
        </div>

        {/* 3. Total Orders */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-card hover:border-blue-400 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-400">إجمالي الطلبات المسجلة</span>
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-stone-900">
              {isLoading ? '...' : totalOrdersCount}
            </span>
            <span className="text-xs font-medium text-stone-400">طلب كلي</span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
            <span>نسبة الاستلام والتسليم:</span>
            <span className="font-bold text-emerald-700">{deliverySuccessRate}%</span>
          </div>
        </div>

        {/* 4. Products & Catalogs */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-card hover:border-brand-gold transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-400">المنتجات النشطة في المتجر</span>
            <div className="p-2.5 rounded-xl bg-stone-100 text-stone-700">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-stone-900">
              {isLoading ? '...' : activeProductsCount}
            </span>
            <span className="text-xs font-medium text-stone-400">من أصل {products.length}</span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
            <span>منتجات بأسعار الجملة:</span>
            <span className="font-bold text-brand-gold-dark">{tieredProductsCount} منتج</span>
          </div>
        </div>

      </div>

      {/* Analytics & Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Interactive 7-Day Sales Trend (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-stone-200/90 shadow-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div>
                <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-brand-gold" />
                  مخطط مبيعات الأيام السبعة الأخيرة
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  حجم الطلبيات والمبيعات اليومية بالدينار الجزائري (دج)
                </p>
              </div>
              <span className="text-xs font-bold text-stone-400 font-mono">
                آخر 7 أيام
              </span>
            </div>

            {/* Visual Bar Chart */}
            <div className="pt-8 pb-4">
              <div className="h-48 flex items-end justify-between gap-2 sm:gap-4 px-2">
                {last7DaysData.map((day, idx) => {
                  const heightPercent = maxDayAmount > 0
                    ? Math.max(12, Math.round((day.amount / maxDayAmount) * 100))
                    : 12;

                  return (
                    <div
                      key={idx}
                      className="flex-1 flex flex-col items-center gap-2 h-full justify-end group relative"
                    >
                      {/* Tooltip on Hover */}
                      <div className="absolute -top-12 z-20 hidden group-hover:flex flex-col items-center bg-stone-900 text-white text-[11px] px-2.5 py-1.5 rounded-xl shadow-xl pointer-events-none whitespace-nowrap">
                        <span className="font-extrabold text-brand-gold">
                          {formatPrice(day.amount)}
                        </span>
                        <span className="text-[10px] text-stone-300">
                          {day.count} طلبيات
                        </span>
                        <div className="w-2 h-2 bg-stone-900 rotate-45 -mb-1 mt-0.5" />
                      </div>

                      {/* Bar */}
                      <div className="w-full max-w-[48px] bg-stone-100 rounded-t-xl overflow-hidden flex flex-col justify-end h-full">
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className={`w-full rounded-t-xl transition-all duration-500 ${
                            day.amount > 0
                              ? 'bg-gradient-to-t from-brand-gold-dark via-brand-gold to-brand-gold-soft group-hover:brightness-110 shadow-sm'
                              : 'bg-stone-200'
                          }`}
                        />
                      </div>

                      {/* Day Label */}
                      <span className="text-[11px] font-bold text-stone-600 group-hover:text-brand-gold transition-colors">
                        {day.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick Analytics Summary Footer */}
          <div className="mt-4 pt-4 border-t border-stone-100 grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
            <div className="p-2.5 rounded-xl bg-stone-50">
              <span className="text-[10px] text-stone-400 block">إجمالي مبيعات الأسبوع</span>
              <span className="text-xs sm:text-sm font-bold text-stone-900">
                {formatPrice(last7DaysData.reduce((s, d) => s + d.amount, 0))}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-stone-50">
              <span className="text-[10px] text-stone-400 block">عدد طلبيات الأسبوع</span>
              <span className="text-xs sm:text-sm font-bold text-stone-900">
                {last7DaysData.reduce((s, d) => s + d.count, 0)} طلب
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-stone-50 col-span-2 sm:col-span-1">
              <span className="text-[10px] text-stone-400 block">أعلى يوم مبيعاً</span>
              <span className="text-xs sm:text-sm font-bold text-brand-gold-dark">
                {last7DaysData.reduce((max, d) => (d.amount > max.amount ? d : max), last7DaysData[0])?.label || 'اليوم'}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Geographic & Delivery Split (1 Col) */}
        <div className="bg-white rounded-3xl border border-stone-200/90 shadow-card p-6 flex flex-col justify-between space-y-6">
          
          {/* Delivery Method Split */}
          <div>
            <h3 className="text-sm font-bold text-stone-900 mb-3 flex items-center justify-between">
              <span>توزيع طرق التوصيل</span>
              <Truck className="w-4 h-4 text-brand-gold" />
            </h3>
            
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="flex items-center gap-1.5 text-stone-700">
                    <Home className="w-3.5 h-3.5 text-brand-emerald" />
                    توصيل للمنزل
                  </span>
                  <span className="text-stone-900">{homeDeliveries} طلب ({homePercent}%)</span>
                </div>
                <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${homePercent}%` }}
                    className="h-full bg-brand-emerald rounded-full transition-all duration-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="flex items-center gap-1.5 text-stone-700">
                    <Building2 className="w-3.5 h-3.5 text-brand-gold-dark" />
                    مكتب Stop Desk
                  </span>
                  <span className="text-stone-900">{deskDeliveries} طلب ({deskPercent}%)</span>
                </div>
                <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${deskPercent}%` }}
                    className="h-full bg-brand-gold rounded-full transition-all duration-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Top Wilayas */}
          <div className="pt-4 border-t border-stone-100">
            <h3 className="text-sm font-bold text-stone-900 mb-3 flex items-center justify-between">
              <span>الولايات الأكثر نشاطاً</span>
              <MapPin className="w-4 h-4 text-red-500" />
            </h3>

            {wilayaDistribution.length === 0 ? (
              <p className="text-xs text-stone-400 text-center py-4">لا توجد بيانات بعد</p>
            ) : (
              <div className="space-y-2.5">
                {wilayaDistribution.map((w, idx) => {
                  const percent = Math.round((w.count / validOrders.length) * 100) || 0;
                  return (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <span className="font-bold text-stone-700 flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-stone-100 text-stone-600 font-mono text-[10px] flex items-center justify-center font-bold">
                          {idx + 1}
                        </span>
                        {w.name}
                      </span>
                      <span className="text-stone-500 font-mono font-bold">
                        {w.count} طلب ({percent}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            href="/admin/shipping"
            className="w-full py-2.5 px-3 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-700 text-xs font-bold text-center block transition-colors"
          >
            تعديل أسعار شحن الـ 58 ولاية
          </Link>
        </div>

      </div>

      {/* Best Sellers Showcase */}
      {bestSellers.length > 0 && (
        <div className="bg-white rounded-3xl border border-stone-200/90 shadow-card p-6">
          <div className="flex items-center justify-between pb-4 border-b border-stone-100">
            <div>
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <Tag className="w-4 h-4 text-brand-gold" />
                المنتجات الأكثر مبيعاً وطلباً
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                أكثر مستلزمات العلب والحوامل طلباً من قبل الصاغة والمحلات
              </p>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-bold text-brand-gold-dark hover:underline flex items-center gap-1"
            >
              <span>إدارة المنتجات</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
            {bestSellers.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-stone-50/70 border border-stone-200/80 hover:border-brand-gold/60 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-stone-400 mb-2">
                    <span className="font-bold text-brand-gold">#{idx + 1} الأكثر مبيعاً</span>
                    <span className="font-mono">{item.quantity} قطعة</span>
                  </div>
                  <h4 className="font-bold text-xs text-stone-900 line-clamp-2 leading-relaxed">
                    {item.name}
                  </h4>
                </div>
                <div className="mt-3 pt-2.5 border-t border-stone-200/60 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-brand-emerald">
                    {formatPrice(item.revenue)}
                  </span>
                  <Link
                    href={`/admin/products`}
                    className="text-[11px] font-bold text-stone-500 hover:text-stone-900 underline"
                  >
                    تعديل
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Orders Section with Quick Status Changer */}
      <div className="bg-white rounded-3xl border border-stone-200/90 shadow-card p-6">
        
        {/* Table Header & Status Filter Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-stone-100">
          <div>
            <h3 className="text-base font-bold text-stone-900">سجل الطلبيات وإدارتها المباشرة</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              يمكنك تغيير حالة الطلب مباشرة من الجدول أو الاتصال بالزبون بضغطة زر واحدة
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-stone-100 rounded-2xl border border-stone-200/80">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === 'all'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              الكل ({orders.length})
            </button>
            <button
              onClick={() => setStatusFilter('new')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === 'new'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              جديدة ({newOrdersCount})
            </button>
            <button
              onClick={() => setStatusFilter('confirmed')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === 'confirmed'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              مؤكدة
            </button>
            <button
              onClick={() => setStatusFilter('shipped')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === 'shipped'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              قيد التوصيل
            </button>
            <button
              onClick={() => setStatusFilter('delivered')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === 'delivered'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              مستلمة
            </button>
          </div>
        </div>

        {/* Table Content */}
        {isLoading ? (
          <div className="py-16 text-center">
            <RefreshCw className="w-7 h-7 text-brand-gold animate-spin mx-auto" />
            <p className="text-xs text-stone-400 mt-2.5">جاري جلب سجل الطلبيات...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-16 text-center text-xs text-stone-500">
            لا توجد طلبيات مطابقة للفرز المختار.
          </div>
        ) : (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-stone-100 text-stone-400 font-medium pb-3">
                  <th className="pb-3 pr-3">رقم الطلب</th>
                  <th className="pb-3">الزبون والهاتف</th>
                  <th className="pb-3">الولاية والعنوان</th>
                  <th className="pb-3">التوصيل</th>
                  <th className="pb-3">المجموع الكلي</th>
                  <th className="pb-3">الحالة (تعديل سريع)</th>
                  <th className="pb-3 pl-3 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredOrders.map((ord) => (
                  <tr
                    key={ord.id}
                    className="hover:bg-stone-50/70 transition-colors group"
                  >
                    {/* Order Number */}
                    <td className="py-4 pr-3">
                      <button
                        onClick={() => setSelectedOrder(ord)}
                        className="font-mono font-bold text-stone-900 hover:text-brand-gold transition-colors block text-left"
                        dir="ltr"
                      >
                        {ord.order_number}
                      </button>
                      <span className="text-[10px] text-stone-400 block font-mono">
                        {ord.created_at ? new Date(ord.created_at).toLocaleDateString('en-GB') : '-'}
                      </span>
                    </td>

                    {/* Customer Info & Quick Call Button */}
                    <td className="py-4">
                      <div className="font-bold text-stone-800">{ord.customer_name}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] text-stone-500 font-mono" dir="ltr">
                          {ord.customer_phone}
                        </span>
                        <a
                          href={`tel:${ord.customer_phone}`}
                          className="p-1 rounded-md bg-stone-100 hover:bg-emerald-50 text-stone-500 hover:text-emerald-700 transition-colors"
                          title="اتصال هاتفي مباشر بالزبون"
                        >
                          <PhoneCall className="w-3 h-3" />
                        </a>
                      </div>
                    </td>

                    {/* Wilaya & Address */}
                    <td className="py-4">
                      <span className="font-bold text-stone-700 block">
                        {ord.wilaya_name || `ولاية ${ord.wilaya_id}`}
                      </span>
                      <span className="text-[11px] text-stone-400 block truncate max-w-[150px]">
                        {ord.commune}
                      </span>
                    </td>

                    {/* Delivery Type */}
                    <td className="py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                          ord.delivery_type === 'home'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-stone-100 text-stone-700'
                        }`}
                      >
                        {ord.delivery_type === 'home' ? (
                          <>
                            <Home className="w-3 h-3" />
                            للمنزل
                          </>
                        ) : (
                          <>
                            <Building2 className="w-3 h-3" />
                            Stop Desk
                          </>
                        )}
                      </span>
                    </td>

                    {/* Total Amount */}
                    <td className="py-4">
                      <span className="font-black text-stone-900 block">
                        {formatPrice(ord.total_amount)}
                      </span>
                      <span className="text-[10px] text-stone-400">
                        شامل الشحن ({formatPrice(ord.shipping_cost)})
                      </span>
                    </td>

                    {/* Inline Quick Status Changer */}
                    <td className="py-4">
                      <div className="relative inline-block">
                        <select
                          value={ord.status}
                          disabled={updatingId === ord.id}
                          onChange={(e) => handleStatusChange(ord.id, e.target.value as OrderStatus)}
                          className={`text-xs font-bold py-1.5 px-3 pr-2 pl-6 rounded-xl border appearance-none cursor-pointer focus:outline-none transition-all ${
                            ord.status === 'new'
                              ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                              : ord.status === 'confirmed'
                              ? 'bg-blue-50 text-blue-900 border-blue-300 hover:bg-blue-100'
                              : ord.status === 'shipped'
                              ? 'bg-purple-50 text-purple-900 border-purple-300 hover:bg-purple-100'
                              : ord.status === 'delivered'
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
                              : 'bg-stone-100 text-stone-700 border-stone-300'
                          }`}
                        >
                          <option value="new">🟡 طلب جديد</option>
                          <option value="confirmed">🔵 تم التأكيد</option>
                          <option value="shipped">🟣 قيد التوصيل</option>
                          <option value="delivered">🟢 مكتمل ومستلم</option>
                          <option value="cancelled">⚪ ملغى</option>
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 absolute left-1.5 top-1/2 -translate-y-1/2 pointer-events-none text-stone-500" />
                      </div>
                    </td>

                    {/* Action Buttons */}
                    <td className="py-4 pl-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => setSelectedOrder(ord)}
                          className="px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-brand-gold hover:text-white text-stone-700 text-xs font-bold transition-all flex items-center gap-1"
                          title="عرض تفاصيل الطلب والمنتجات"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>تفاصيل</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Navigation Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/admin/products"
          className="p-5 rounded-2xl bg-white border border-stone-200/90 hover:border-brand-gold/60 shadow-card transition-all flex items-center gap-3.5 group"
        >
          <div className="p-3 rounded-xl bg-brand-gold/15 text-brand-gold-dark group-hover:bg-brand-gold group-hover:text-white transition-colors">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-stone-900">إدارة كتالوج المنتجات</h4>
            <p className="text-[11px] text-stone-500">إضافة وتعديل الألوان والصور وشرائح الجملة</p>
          </div>
        </Link>

        <Link
          href="/admin/shipping"
          className="p-5 rounded-2xl bg-white border border-stone-200/90 hover:border-brand-gold/60 shadow-card transition-all flex items-center gap-3.5 group"
        >
          <div className="p-3 rounded-xl bg-brand-emerald/15 text-brand-emerald group-hover:bg-brand-emerald group-hover:text-white transition-colors">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-stone-900">أسعار شحن الـ 58 ولاية</h4>
            <p className="text-[11px] text-stone-500">تحديث تكلفة التوصيل للمنزل ولمكاتب Stop Desk</p>
          </div>
        </Link>

        <Link
          href="/admin/categories"
          className="p-5 rounded-2xl bg-white border border-stone-200/90 hover:border-brand-gold/60 shadow-card transition-all flex items-center gap-3.5 group"
        >
          <div className="p-3 rounded-xl bg-stone-100 text-stone-700 group-hover:bg-stone-800 group-hover:text-white transition-colors">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-stone-900">أقسام وتصنيفات المتجر</h4>
            <p className="text-[11px] text-stone-500">إدارة مجموعات علب الخواتم والأطقم وحوامل العرض</p>
          </div>
        </Link>
      </div>

      {/* Modal: Quick Order Details Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-stone-200 p-6 space-y-6">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-stone-200">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-brand-gold/15 text-brand-gold-dark">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-stone-900 flex items-center gap-2">
                    تفاصيل الطلب: <span className="font-mono text-brand-gold-dark" dir="ltr">{selectedOrder.order_number}</span>
                  </h3>
                  <p className="text-[11px] text-stone-400 font-mono">
                    تاريخ التسجيل:{' '}
                    {selectedOrder.created_at
                      ? `${new Date(selectedOrder.created_at).toLocaleDateString('en-GB')} - ${new Date(
                          selectedOrder.created_at
                        ).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
                      : '-'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-xl text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer & Shipping Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-stone-50 border border-stone-200/80 text-xs">
              <div>
                <span className="text-[10px] text-stone-400 font-bold block mb-1">معلومات الزبون</span>
                <div className="font-bold text-stone-900">{selectedOrder.customer_name}</div>
                <div className="flex items-center gap-2 mt-1">
                  <a
                    href={`tel:${selectedOrder.customer_phone}`}
                    className="font-mono font-bold text-brand-gold-dark hover:underline flex items-center gap-1"
                    dir="ltr"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    {selectedOrder.customer_phone}
                  </a>
                </div>
              </div>
              <div>
                <span className="text-[10px] text-stone-400 font-bold block mb-1">وجهة التوصيل</span>
                <div className="font-bold text-stone-900">
                  {selectedOrder.wilaya_name || `ولاية ${selectedOrder.wilaya_id}`} - {selectedOrder.commune}
                </div>
                <div className="text-stone-500 mt-1">
                  طريقة الشحن: {selectedOrder.delivery_type === 'home' ? 'توصيل للمنزل' : 'مكتب ياليدين / Stop Desk'}
                </div>
              </div>
            </div>

            {selectedOrder.notes && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <span className="font-bold block mb-0.5">ملاحظات الزبون:</span>
                {selectedOrder.notes}
              </div>
            )}

            {/* Items Table */}
            <div>
              <h4 className="text-xs font-bold text-stone-900 mb-2">عناصر الطلبية</h4>
              <div className="border border-stone-200 rounded-2xl overflow-hidden">
                <table className="w-full text-right text-xs">
                  <thead className="bg-stone-100 text-stone-600 font-bold border-b border-stone-200">
                    <tr>
                      <th className="p-3">المنتج</th>
                      <th className="p-3">اللون</th>
                      <th className="p-3">الكمية</th>
                      <th className="p-3">سعر الوحدة</th>
                      <th className="p-3">الإجمالي</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {selectedOrder.items?.map((item, idx) => (
                      <tr key={idx} className="hover:bg-stone-50">
                        <td className="p-3 font-bold text-stone-800">{item.product_name}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[11px] font-medium">
                            {item.selected_color_name}
                          </span>
                        </td>
                        <td className="p-3 font-mono font-bold">{item.quantity}</td>
                        <td className="p-3 font-bold">{formatPrice(item.applied_unit_price)}</td>
                        <td className="p-3 font-extrabold text-stone-900">{formatPrice(item.line_total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Financial Summary */}
            <div className="border-t border-stone-200 pt-4 space-y-1.5 text-xs text-stone-600">
              <div className="flex justify-between">
                <span>مجموع المنتجات:</span>
                <span className="font-bold text-stone-900">{formatPrice(selectedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>تكلفة الشحن:</span>
                <span className="font-bold text-stone-900">{formatPrice(selectedOrder.shipping_cost)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-stone-900 pt-2 border-t border-stone-100">
                <span>المجموع الإجمالي للدفع عند الاستلام:</span>
                <span className="text-brand-emerald">{formatPrice(selectedOrder.total_amount)}</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-200">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-stone-500">تغيير الحالة:</span>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value as OrderStatus)}
                  className="text-xs font-bold py-1.5 px-3 rounded-xl border border-stone-300 bg-white"
                >
                  <option value="new">طلب جديد</option>
                  <option value="confirmed">تأكيد الطلبية</option>
                  <option value="shipped">قيد التوصيل</option>
                  <option value="delivered">مكتمل ومستلم</option>
                  <option value="cancelled">إلغاء الطلب</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>طباعة</span>
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-bold hover:bg-black transition-colors"
                >
                  إغلاق
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
