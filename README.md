# متجر Éclat de Boîte | إشراقة العلب — مستلزمات تعليب وعرض المجوهرات

متجر إلكتروني متكامل ولوحة تحكم مركزية لعرض وبيع مستلزمات تعليب وعرض المجوهرات الفاخرة في الجزائر (علب مخصصة، صواني خواتم، مانيكانات، وحافظات ساعات) مع تسعير تدرجي للجملة وتوصيل للولايات الـ 58.

---

## المميزات الرئيسية
- **الهوية العربية (`lang="ar" dir="rtl"`):** العملة بالدينار الجزائري (`دج`) مع استخدام الأرقام اللاتينية القياسية (`0-9`) في كامل الموقع.
- **تدرج الأسعار التلقائي (Wholesale Tiers):** حساب فوري لسعر القطعة والمجموع عند تغيير الكمية في صفحة المنتج والسلة.
- **تبديل الألوان والصور:** عرض دوائر الألوان مع تحديث الصورة والسعر اللحظي.
- **الدفع عند الاستلام (COD):** تحقق من صيغة الهاتف الجزائري (`05 / 06 / 07`) وقائمة الـ 58 ولاية (للمنزل أو لمكتب Stop Desk).
- **لوحة تحكم إدارية (`/admin`):** محمية عبر Supabase Auth، مع إحصائيات المبيعات، إدارة المنتجات ورفع الصور لـ Supabase Storage، إدارة التصنيفات، إدارة الطلبات وتصدير CSV، وتحديث أسعار الشحن للولايات الـ 58.

---

## البنية التقنية (Tech Stack)
- **Framework:** Next.js 14 (App Router) + TypeScript
- **Styling:** Tailwind CSS + Lucide React
- **Database, Auth & Storage:** Supabase (PostgreSQL + RLS + RPC + Storage)
- **State Management:** Zustand (مع حفظ السلة في `localStorage`)
- **Validation:** Zod + React Hook Form

---

## التشغيل المحلي
```bash
npm install
npm run dev
```
- واجهة المتجر: `http://localhost:3000`
- لوحة التحكم: `http://localhost:3000/admin/login`
- اختبار منطق السعر التدرجي: `node scripts/test-pricing.js`

---

## النشر على Vercel + Supabase
1. نفّذ محتوى `supabase/schema.sql` في **SQL Editor** بمشروع Supabase.
2. أنشئ حساب المدير في **Authentication ← Users**.
3. ارفع المشروع إلى **GitHub** (ملف `.gitignore` يمنع رفع `.env.local` والملفات الكبيرة غير المستخدمة).
4. اربط المستودع في **Vercel** وأضف متغيرات البيئة التالية في إعدادات المشروع (**Environment Variables**):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - *(اختياري لتنبيهات واتساب عبر CallMeBot - رقم أو عدة أرقام)* `WHATSAPP_CALLMEBOT_RECIPIENTS` بصيغة `+213XXXXXXXXX:APIKEY1,+213YYYYYYYYY:APIKEY2`
   - *(اختياري لتنبيهات تلغرام)* `TELEGRAM_BOT_TOKEN` و`TELEGRAM_CHAT_ID`
   - *(اختياري للبكسل الإعلاني)* `NEXT_PUBLIC_META_PIXEL_ID` و`NEXT_PUBLIC_TIKTOK_PIXEL_ID`
5. بعد النشر، أضف رابط موقعك النهائي (`https://your-domain.vercel.app`) داخل **Supabase ← Authentication ← URL Configuration ← Site URL**.
