import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import TrackingPixels from '@/components/analytics/TrackingPixels';

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')
  ),
  title: 'Éclat de Boîte | إشراقة العلب - مستلزمات تعليب وعرض المجوهرات الفاخرة بالجزائر',
  description: 'المتجر الرائد لعلب المجوهرات المخصصة والمطبوعة، صواني الخواتم، حوامل العرض والمانيكانات، وحافظات الساعات والأساور. توصيل سريع لكافة الـ 58 ولاية مع أسعار جملة وتجزئة.',
  icons: {
    icon: '/images/logo.jpg',
    apple: '/images/logo.jpg',
  },
  openGraph: {
    title: 'Éclat de Boîte | إشراقة العلب - مستلزمات تعليب وعرض المجوهرات',
    description: 'علب مجوهرات مخصصة، صواني عرض خواتم، مانيكانات، وحافظات ساعات بأسعار الجملة والتجزئة عبر 58 ولاية في الجزائر.',
    locale: 'ar_DZ',
    type: 'website',
    images: [
      {
        url: '/images/IMG-20261031-WA0060.jpg',
        width: 1200,
        height: 630,
        alt: 'Éclat de Boîte - إشراقة العلب',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col font-arabic bg-[#FAF8F5]">
        <TrackingPixels />
        <Navbar />
        <main className="flex-1 w-full min-w-0">{children}</main>
        <Footer />
        <CartDrawer />
      </body>
    </html>
  );
}
