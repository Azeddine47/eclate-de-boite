'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import confetti from 'canvas-confetti';
import {
  CheckCircle,
  Printer,
  ShoppingBag,
  Truck,
  Phone,
  MapPin,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { getOrderByNumber } from '@/lib/data-service';
import { Order } from '@/types';
import { formatPrice } from '@/lib/pricing';

export default function OrderSuccessPage() {
  const params = useParams();
  const orderNumber = params?.orderNumber as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // تشغيل احتفال الكونفيتي عند الوصول لصفحة تأكيد الطلب
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#B89B5E', '#0F382A', '#D4AF37', '#1C1917'],
      });
    } catch {
      // Ignored if confetti unavailable
    }

    async function load() {
      if (!orderNumber) return;
      setIsLoading(true);
      try {
        const ord = await getOrderByNumber(orderNumber);
        if (ord) setOrder(ord);
      } catch (e) {
        console.error('Failed to load order', e);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [orderNumber]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 md:py-16">
      {/* Success Banner */}
      <div className="text-center space-y-4 mb-8">
        <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
          <CheckCircle className="w-12 h-12" />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-gold/15 text-brand-gold-dark text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>تم تسجيل طلبك بنجاح!</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
          شكراً لتسوقك مع Éclat de Boîte
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
          سيتصل بك فريق التأكيد هاتفياً للتأكد من تفاصيل العنوان وتأكيد شحن طلبيتك في أقرب وقت.
        </p>
      </div>

      {/* Printable Receipt Card */}
      <div className="bg-white rounded-3xl border border-stone-200/90 shadow-card p-6 sm:p-8 space-y-6 print:shadow-none print:border-none">
        
        {/* Receipt Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-stone-100 gap-4">
          <div>
            <span className="text-xs text-stone-400 block font-medium">رقم الطلب الفريد</span>
            <span className="text-xl sm:text-2xl font-black text-brand-emerald tracking-wider font-mono">
              {orderNumber}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors print:hidden"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة الفاتورة</span>
            </button>
          </div>
        </div>

        {/* Customer & Delivery Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-stone-50 border border-stone-200/70 text-xs">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-stone-700">
              <span className="font-bold">المستلم:</span>
              <span>{order?.customer_name || 'الزبون'}</span>
            </div>
            <div className="flex items-center gap-2 text-stone-700">
              <Phone className="w-3.5 h-3.5 text-stone-400" />
              <span dir="ltr">{order?.customer_phone || ''}</span>
            </div>
            <div className="flex items-center gap-2 text-stone-700">
              <Calendar className="w-3.5 h-3.5 text-stone-400" />
              <span>
                {order?.created_at
                  ? new Date(order.created_at).toLocaleDateString('en-GB')
                  : new Date().toLocaleDateString('en-GB')}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-stone-700">
              <MapPin className="w-3.5 h-3.5 text-stone-400" />
              <span>
                الولاية {order?.wilaya_name ? `(${order.wilaya_name})` : ''} - {order?.commune}
              </span>
            </div>
            <div className="flex items-center gap-2 text-stone-700">
              <Truck className="w-3.5 h-3.5 text-stone-400" />
              <span>
                طريقة الاستلام:{' '}
                <strong>
                  {order?.delivery_type === 'home' ? 'توصيل للمنزل' : 'استلام من المكتب (Stop Desk)'}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2 text-stone-700">
              <span className="font-bold">طريقة الدفع:</span>
              <span className="text-emerald-700 font-bold">الدفع عند الاستلام (COD)</span>
            </div>
          </div>
        </div>

        {/* Purchased Items Table */}
        <div>
          <h3 className="text-sm font-bold text-stone-900 mb-3">تفاصيل العناصر المطلوبة:</h3>
          <div className="divide-y divide-stone-100 border-t border-b border-stone-100">
            {order?.items?.map((item, index) => (
              <div key={index} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-bold text-stone-900">{item.product_name}</h4>
                  <div className="text-[11px] text-stone-500 mt-0.5">
                    اللون: {item.selected_color_name} • الكمية: {item.quantity} × {formatPrice(item.applied_unit_price)}
                  </div>
                </div>
                <span className="font-extrabold text-stone-900">
                  {formatPrice(item.line_total)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="space-y-2 text-xs pt-2">
          <div className="flex justify-between text-stone-600">
            <span>المجموع الفرعي:</span>
            <span className="font-bold">{formatPrice(order?.subtotal || 0)}</span>
          </div>
          <div className="flex justify-between text-stone-600">
            <span>تكلفة الشحن والتوصيل:</span>
            <span className="font-bold">{formatPrice(order?.shipping_cost || 0)}</span>
          </div>
          <div className="flex justify-between text-sm font-black text-brand-emerald pt-2 border-t border-stone-200">
            <span>المجموع الإجمالي الواجب دفعه عند الاستلام:</span>
            <span className="text-xl">{formatPrice(order?.total_amount || 0)}</span>
          </div>
        </div>

        {order?.notes && (
          <div className="p-3 rounded-xl bg-amber-50 text-amber-900 text-xs">
            <strong>ملاحظات العميل:</strong> {order.notes}
          </div>
        )}

      </div>

      {/* Action buttons */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 print:hidden">
        <Link
          href="/"
          className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-brand-gold hover:bg-brand-gold-dark text-white font-bold text-xs shadow-md transition-all text-center"
        >
          العودة للمتجر ومتابعة التسوق
        </Link>
        <button
          onClick={() => window.print()}
          className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-xs transition-all text-center flex items-center justify-center gap-2"
        >
          <Printer className="w-4 h-4 text-stone-600" />
          <span>طباعة وصل الطلب</span>
        </button>
      </div>
    </div>
  );
}
