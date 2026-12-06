import React from 'react';
import Link from 'next/link';
import { Truck, ShieldCheck, PhoneCall, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 mt-20 border-t border-brand-gold/30">
      {/* Features Banner */}
      <div className="border-b border-stone-800 bg-stone-950/60 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-right">
            
            <div className="flex items-center gap-4 justify-center md:justify-start p-4 rounded-xl bg-stone-900/60 border border-stone-800">
              <div className="p-3 rounded-full bg-brand-gold/15 text-brand-gold">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">توصيل للولايات الـ 58</h4>
                <p className="text-xs text-stone-400 mt-0.5">شحن آمن وسريع للمنزل أو أقرب مكتب Stop Desk</p>
              </div>
            </div>

            <div className="flex items-center gap-4 justify-center md:justify-start p-4 rounded-xl bg-stone-900/60 border border-stone-800">
              <div className="p-3 rounded-full bg-brand-gold/15 text-brand-gold">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">أسعار جملة وتدرج كميات</h4>
                <p className="text-xs text-stone-400 mt-0.5">تخفيضات آلية عند طلب الكميات للمحلات والمشاريع</p>
              </div>
            </div>

            <div className="flex items-center gap-4 justify-center md:justify-start p-4 rounded-xl bg-stone-900/60 border border-stone-800">
              <div className="p-3 rounded-full bg-brand-gold/15 text-brand-gold">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">الدفع عند الاستلام (COD)</h4>
                <p className="text-xs text-stone-400 mt-0.5">افحص طلبك وادفع بأمان عند وصول الموزع</p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 min-w-[48px] min-h-[48px] max-w-[48px] max-h-[48px] rounded-full overflow-hidden bg-black border-2 border-brand-gold/60 shrink-0 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo.jpg"
                  alt="Éclat de Boîte"
                  width={48}
                  height={48}
                  className="w-full h-full object-cover rounded-full"
                  style={{ width: '48px', height: '48px', objectFit: 'cover' }}
                  loading="lazy"
                />
              </div>
              <div>
                <span className="font-bold text-xl text-white block">Éclat de Boîte</span>
                <span className="text-xs text-brand-gold">إشراقة العلب لمستلزمات المجوهرات</span>
              </div>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed max-w-md">
              المتجر المتخصص في توريد علب المجوهرات المخصصة والمطبوعة، حوامل العرض الفاخرة، صواني الخواتم، وحافظات الساعات والأساور لصاغة الذهب والمجوهرات ومصممي الإكسسوارات بأسعار التجزئة والجملة.
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-brand-gold">
              <PhoneCall className="w-4 h-4 shrink-0" />
              <span>خدمة الزبائن والطلبيات المخصصة: <a href="tel:0658232416" className="inline-block font-mono font-bold hover:underline" dir="ltr">0658232416</a></span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold text-sm mb-4 border-r-2 border-brand-gold pr-2">أقسام المتجر</h4>
            <ul className="space-y-2 text-sm text-stone-400">
              <li><Link href="/?category=c1#products-section" className="hover:text-brand-gold transition-colors">علب هدايا وأطقم مخصصة</Link></li>
              <li><Link href="/?category=c2#products-section" className="hover:text-brand-gold transition-colors">صواني وألواح عرض الخواتم</Link></li>
              <li><Link href="/?category=c3#products-section" className="hover:text-brand-gold transition-colors">مانيكانات وحوامل عرض الأطقم</Link></li>
              <li><Link href="/?category=c4#products-section" className="hover:text-brand-gold transition-colors">علب وصواني الساعات والأساور</Link></li>
              <li><Link href="/?category=c5#products-section" className="hover:text-brand-gold transition-colors">ديكورات واجهات المحلات</Link></li>
            </ul>
          </div>

          {/* Customer Service & Support */}
          <div>
            <h4 className="text-white font-bold text-sm mb-4 border-r-2 border-brand-gold pr-2">خدمة الزبائن والشحن</h4>
            <ul className="space-y-2 text-sm text-stone-400">
              <li><Link href="/cart" className="hover:text-brand-gold transition-colors">سلة المشتريات</Link></li>
              <li><Link href="/checkout" className="hover:text-brand-gold transition-colors">إتمام الطلب السريع</Link></li>
              <li><a href="tel:0658232416" className="hover:text-brand-gold transition-colors">اتصل بنا للطلبيات الخاصة</a></li>
              <li className="text-xs text-stone-500 pt-2">الجزائر العاصمة، الجزائر</li>
            </ul>
          </div>

        </div>

        <div className="mt-12 pt-6 border-t border-stone-800 text-center text-xs text-stone-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Éclat de Boîte (إشراقة العلب). جميع الحقوق محفوظة.</p>
          <p className="flex items-center gap-1">
            صُمم بفخامة بأيدي جزائرية • أسعار واضحة بالدينار الجزائري (دج)
          </p>
        </div>
      </div>
    </footer>
  );
}
