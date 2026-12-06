'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Truck,
  Building2,
  ShieldCheck,
  ArrowRight,
  Phone,
  User,
  MapPin,
  FileText,
  ShoppingBag,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { getWilayas, createOrder } from '@/lib/data-service';
import { WilayaShipping, DeliveryType } from '@/types';
import { checkoutSchema, CheckoutFormData } from '@/lib/validations';
import { formatPrice } from '@/lib/pricing';
import { trackInitiateCheckout, trackPurchase } from '@/lib/analytics';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getSubtotal, getItemCount, clearCart } = useCartStore();
  const subtotal = getSubtotal();
  const totalItemsCount = getItemCount();

  const [wilayas, setWilayas] = useState<WilayaShipping[]>([]);
  const [isLoadingWilayas, setIsLoadingWilayas] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && items.length > 0) {
      trackInitiateCheckout(subtotal, totalItemsCount);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customer_name: '',
      customer_phone: '',
      wilaya_id: 16, // Default: Alger
      commune: '',
      delivery_type: 'home',
      notes: '',
    },
  });

  const selectedWilayaId = watch('wilaya_id');
  const selectedDeliveryType = watch('delivery_type') as DeliveryType;

  // تحميل الولايات الـ 58 النشطة فقط
  useEffect(() => {
    async function load() {
      setIsLoadingWilayas(true);
      try {
        const data = await getWilayas();
        const activeWilayas = data.filter((w) => w.is_active !== false);
        setWilayas(activeWilayas);
        if (activeWilayas.length > 0 && !activeWilayas.some((w) => w.id === 16)) {
          setValue('wilaya_id', activeWilayas[0].id);
        }
      } catch (e) {
        console.error('Failed to load wilayas', e);
      } finally {
        setIsLoadingWilayas(false);
      }
    }
    load();
  }, [setValue]);

  // حساب تكلفة التوصيل بناءً على الولاية ونوع التوصيل المختار
  const currentWilaya = wilayas.find((w) => w.id === Number(selectedWilayaId));
  const shippingCost = currentWilaya
    ? selectedDeliveryType === 'home'
      ? currentWilaya.home_delivery_price
      : currentWilaya.desk_delivery_price
    : 500;

  const totalAmount = subtotal + shippingCost;

  // إرسال الطلب
  const onSubmit = async (formData: CheckoutFormData) => {
    if (items.length === 0) {
      setSubmitError('السلة فارغة، يرجى إضافة منتجات أولاً');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const orderItems = items.map((item) => ({
        product_id: item.product.id,
        product_name: item.product.name,
        selected_color_name: item.selectedColor.color_name,
        selected_color_hex: item.selectedColor.hex_code,
        selected_color_image: item.selectedColor.image_url,
        quantity: item.quantity,
        applied_unit_price: item.appliedUnitPrice,
        line_total: item.lineTotal,
      }));

      const newOrder = await createOrder({
        customer_name: formData.customer_name,
        customer_phone: formData.customer_phone,
        wilaya_id: formData.wilaya_id,
        commune: formData.commune,
        delivery_type: formData.delivery_type,
        subtotal,
        shipping_cost: shippingCost,
        total_amount: totalAmount,
        notes: formData.notes,
        items: orderItems,
      });

      // تتبع التحويل للبكسل وإرسال إشعار تلغرام الفوري دون تعطيل الطلب
      trackPurchase({
        orderNumber: newOrder.order_number,
        totalAmount,
        itemIds: items.map((i) => i.product.id),
        itemCount: totalItemsCount,
      });

      try {
        await fetch('/api/notify-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body: JSON.stringify({
            order_number: newOrder.order_number,
            customer_name: formData.customer_name,
            customer_phone: formData.customer_phone,
            wilaya_id: formData.wilaya_id,
            wilaya_name: currentWilaya?.name_ar || newOrder.wilaya_name || '',
            commune: formData.commune,
            delivery_type: formData.delivery_type,
            subtotal,
            shipping_cost: shippingCost,
            total_amount: totalAmount,
            notes: formData.notes,
            items: orderItems.map((i) => ({
              product_name: i.product_name,
              selected_color_name: i.selected_color_name,
              quantity: i.quantity,
              applied_unit_price: i.applied_unit_price,
              line_total: i.line_total,
            })),
          }),
        });
      } catch {
        // تجاهل خطأ الإشعار لعدم تعطيل تأكيد الطلب
      }

      // إفراغ السلة والتوجيه لصفحة النجاح
      clearCart();
      router.push(`/order-success/${newOrder.order_number}`);
    } catch (err) {
      console.error('Failed to create order', err);
      setSubmitError('حدث خطأ أثناء حفظ الطلب، يرجى المحاولة مرة أخرى أو الاتصال بنا مباشرة');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <RefreshCw className="w-8 h-8 text-brand-gold animate-spin" />
        <p className="text-xs text-stone-500 font-medium">جاري تجهيز صفحة إتمام الطلب...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center text-stone-400 mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-stone-800">السلة فارغة</h2>
        <p className="text-xs text-stone-500">
          لا يمكن إتمام الطلب والسلة فارغة. يرجى اختيار منتجاتك أولاً.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-brand-gold text-white text-xs font-bold hover:bg-brand-gold-dark"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للمتجر</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      {/* Page Title */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
          إتمام الطلب والدفع عند الاستلام
        </h1>
        <p className="text-xs text-stone-500 mt-1">
          املأ بياناتك وسنتصل بك لتأكيد طلبك قبل الشحن
        </p>
      </div>

      {submitError && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Checkout Form (Right side in RTL) */}
          <div className="lg:col-span-7 min-w-0 bg-white p-5 sm:p-8 rounded-3xl border border-stone-200/90 shadow-card space-y-6">
            <h2 className="text-base font-bold text-stone-900 border-b border-stone-100 pb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-brand-gold" />
              <span>معلومات المستلم والعنوان</span>
            </h2>

            {/* Customer Name */}
            <div>
              <label className="block text-xs font-bold text-stone-800 mb-1.5">
                الاسم الكامل <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="مثال: ياسمين بوعلام أو مجوهرات البركة"
                  {...register('customer_name')}
                  className={`w-full pr-10 pl-4 py-3 text-sm rounded-xl border bg-stone-50 focus:bg-white focus:outline-none transition-all ${
                    errors.customer_name
                      ? 'border-red-400 focus:ring-2 focus:ring-red-200'
                      : 'border-stone-200 focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold'
                  }`}
                />
                <User className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
              {errors.customer_name && (
                <p className="text-[11px] text-red-600 font-medium mt-1">
                  {errors.customer_name.message}
                </p>
              )}
            </div>

            {/* Customer Phone (Algerian validation) */}
            <div>
              <label className="block text-xs font-bold text-stone-800 mb-1.5">
                رقم الهاتف المحمول <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="tel"
                  dir="ltr"
                  placeholder="0555 12 34 56"
                  {...register('customer_phone')}
                  className={`w-full pl-10 pr-4 py-3 text-sm text-right rounded-xl border bg-stone-50 focus:bg-white focus:outline-none transition-all ${
                    errors.customer_phone
                      ? 'border-red-400 focus:ring-2 focus:ring-red-200'
                      : 'border-stone-200 focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold'
                  }`}
                />
                <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
              <p className="text-[10px] text-stone-400 mt-1">
                الصيغ المقبولة: يبدأ بـ 05، 06، أو 07 ويتكون من 10 أرقام قياسية.
              </p>
              {errors.customer_phone && (
                <p className="text-[11px] text-red-600 font-medium mt-1">
                  {errors.customer_phone.message}
                </p>
              )}
            </div>

            {/* Wilaya & Delivery Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Wilaya Selection (1 to 58) */}
              <div>
                <label className="block text-xs font-bold text-stone-800 mb-1.5">
                  الولاية <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    {...register('wilaya_id')}
                    disabled={isLoadingWilayas}
                    className="w-full pr-10 pl-4 py-3 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold transition-all"
                  >
                    {wilayas.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.id} - {w.name_ar}
                      </option>
                    ))}
                  </select>
                  <MapPin className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                {errors.wilaya_id && (
                  <p className="text-[11px] text-red-600 font-medium mt-1">
                    {errors.wilaya_id.message}
                  </p>
                )}
              </div>

              {/* Commune / Address */}
              <div>
                <label className="block text-xs font-bold text-stone-800 mb-1.5">
                  البلدية والعنوان <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="اسم البلدية والحي أو الشارع"
                    {...register('commune')}
                    className={`w-full pr-10 pl-4 py-3 text-sm rounded-xl border bg-stone-50 focus:bg-white focus:outline-none transition-all ${
                      errors.commune
                        ? 'border-red-400 focus:ring-2 focus:ring-red-200'
                        : 'border-stone-200 focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold'
                    }`}
                  />
                  <Building2 className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
                {errors.commune && (
                  <p className="text-[11px] text-red-600 font-medium mt-1">
                    {errors.commune.message}
                  </p>
                )}
              </div>

            </div>

            {/* Delivery Type Option (Home vs Stop Desk) */}
            <div>
              <label className="block text-xs font-bold text-stone-800 mb-2">
                اختر طريقة التوصيل:
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Home Delivery */}
                <label
                  onClick={() => setValue('delivery_type', 'home')}
                  className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                    selectedDeliveryType === 'home'
                      ? 'border-brand-gold bg-brand-gold/10 ring-2 ring-brand-gold/40'
                      : 'border-stone-200 bg-stone-50 hover:bg-stone-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-white border border-stone-200 text-brand-emerald">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-stone-900">توصيل للمنزل</div>
                      <div className="text-[11px] text-stone-500">حتى باب منزلك أو محلك</div>
                    </div>
                  </div>
                  <div className="text-left">
                    <span className="text-sm font-black text-brand-gold-dark">
                      {currentWilaya ? formatPrice(currentWilaya.home_delivery_price) : '...'}
                    </span>
                  </div>
                </label>

                {/* Desk Stop Desk Delivery */}
                <label
                  onClick={() => setValue('delivery_type', 'desk')}
                  className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                    selectedDeliveryType === 'desk'
                      ? 'border-brand-gold bg-brand-gold/10 ring-2 ring-brand-gold/40'
                      : 'border-stone-200 bg-stone-50 hover:bg-stone-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-white border border-stone-200 text-stone-700">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-stone-900">استلام من المكتب</div>
                      <div className="text-[11px] text-stone-500">مكتب شركة التوصيل (Stop Desk)</div>
                    </div>
                  </div>
                  <div className="text-left">
                    <span className="text-sm font-black text-brand-gold-dark">
                      {currentWilaya ? formatPrice(currentWilaya.desk_delivery_price) : '...'}
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-bold text-stone-800 mb-1.5">
                ملاحظات إضافية للتوصيل (اختياري)
              </label>
              <div className="relative">
                <textarea
                  rows={2}
                  placeholder="مثال: يرجى التوصيل بعد الساعة الثانية ظهراً، أو الاتصال بالرقم البديل..."
                  {...register('notes')}
                  className="w-full pr-10 pl-4 py-2.5 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold transition-all"
                />
                <FileText className="w-4 h-4 text-stone-400 absolute right-3.5 top-3" />
              </div>
            </div>

          </div>

          {/* Order Summary & Submit (Left side in RTL) */}
          <div className="lg:col-span-5 min-w-0 bg-white p-5 sm:p-8 rounded-3xl border border-stone-200/90 shadow-card space-y-6 sticky top-28">
            <h2 className="text-base font-bold text-stone-900 border-b border-stone-100 pb-3 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-brand-gold" />
                <span>ملخص الطلبية</span>
              </span>
              <span className="text-xs text-stone-500 font-medium">
                {items.length} {items.length === 1 ? 'عنصر' : 'عناصر'}
              </span>
            </h2>

            {/* Items list preview */}
            <div className="max-h-60 overflow-y-auto space-y-3 pl-1 pr-1">
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.selectedColor.color_name}`}
                  className="flex items-center justify-between text-xs py-1"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-lg overflow-hidden border border-stone-200 bg-stone-50 shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.selectedColor.image_url || item.product.colors[0]?.image_url}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-stone-800 line-clamp-1">{item.product.name}</h4>
                      <div className="text-[10px] text-stone-400 flex items-center gap-1">
                        <span>اللون: {item.selectedColor.color_name}</span>
                        <span>•</span>
                        <span>الكمية: {item.quantity}</span>
                      </div>
                    </div>
                  </div>
                  <span className="font-extrabold text-stone-900 shrink-0">
                    {formatPrice(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-3 pt-4 border-t border-stone-100 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>المجموع الفرعي:</span>
                <span className="font-bold text-stone-900">{formatPrice(subtotal)}</span>
              </div>
              
              <div className="flex justify-between text-stone-600">
                <span className="flex items-center gap-1">
                  <span>تكلفة الشحن</span>
                  <span className="text-[10px] text-stone-400">
                    ({currentWilaya?.name_ar} - {selectedDeliveryType === 'home' ? 'منزل' : 'مكتب'})
                  </span>:
                </span>
                <span className="font-bold text-brand-gold-dark">{formatPrice(shippingCost)}</span>
              </div>

              <div className="pt-3 border-t border-stone-200 flex justify-between items-baseline">
                <div>
                  <span className="text-sm font-extrabold text-stone-900 block">
                    المجموع الإجمالي للدفع:
                  </span>
                  <span className="text-[10px] text-stone-400">
                    شامل المنتجات ومصاريف التوصيل
                  </span>
                </div>
                <span className="text-2xl font-black text-brand-emerald">
                  {formatPrice(totalAmount)}
                </span>
              </div>
            </div>

            {/* Payment Badge */}
            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-amber-900 text-xs flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0" />
              <div>
                <strong>الدفع عند الاستلام (COD)</strong>
                <p className="text-[11px] text-amber-800 mt-0.5">
                  لا تدفع أي دينار الآن! سيتم الدفع نقداً للموزع عند فحص واستلام شحنتك.
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-brand-gold hover:bg-brand-gold-dark text-white font-bold text-sm shadow-luxury transition-all active:scale-[0.99] disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>جاري تسجيل وتأكيد الطلب...</span>
                </>
              ) : (
                <>
                  <span>تأكيد الطلب الآن ({formatPrice(totalAmount)})</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-center text-[10px] text-stone-400">
              بالضغط على تأكيد الطلب، فإنك توافق على سياسة التوصيل والتواصل معك عبر الهاتف.
            </p>

          </div>

        </div>
      </form>
    </div>
  );
}
